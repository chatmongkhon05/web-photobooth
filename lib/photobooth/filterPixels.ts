import {
  DEFAULT_ADJUSTMENTS,
  type ImageAdjustments,
  type PixelFilterParams,
} from "./presets";

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function multiply3x3(a: number[], b: number[]): number[] {
  const out = new Array<number>(9);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      out[row * 3 + col] =
        a[row * 3 + 0] * b[0 * 3 + col] +
        a[row * 3 + 1] * b[1 * 3 + col] +
        a[row * 3 + 2] * b[2 * 3 + col];
    }
  }
  return out;
}

function buildColorMatrix(params: PixelFilterParams): number[] {
  let m = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  if (params.hueRotate !== 0) {
    const rad = (params.hueRotate * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const hueMat = [
      0.213 + cos * 0.787 - sin * 0.213,
      0.715 - cos * 0.715 - sin * 0.715,
      0.072 - cos * 0.072 + sin * 0.928,
      0.213 - cos * 0.213 + sin * 0.143,
      0.715 + cos * 0.285 + sin * 0.14,
      0.072 - cos * 0.072 - sin * 0.283,
      0.213 - cos * 0.213 - sin * 0.787,
      0.715 - cos * 0.715 + sin * 0.715,
      0.072 + cos * 0.928 + sin * 0.072,
    ];
    m = multiply3x3(hueMat, m);
  }

  if (params.saturate !== 1) {
    const s = params.saturate;
    const satMat = [
      0.2126 + 0.7874 * s,
      0.7152 - 0.7152 * s,
      0.0722 - 0.0722 * s,
      0.2126 - 0.2126 * s,
      0.7152 + 0.2848 * s,
      0.0722 - 0.0722 * s,
      0.2126 - 0.2126 * s,
      0.7152 - 0.7152 * s,
      0.0722 + 0.9278 * s,
    ];
    m = multiply3x3(satMat, m);
  }

  if (params.grayscale > 0) {
    const g = 1 - params.grayscale;
    const grayMat = [
      0.2126 + 0.7874 * g,
      0.7152 - 0.7152 * g,
      0.0722 - 0.0722 * g,
      0.2126 - 0.2126 * g,
      0.7152 + 0.2848 * g,
      0.0722 - 0.0722 * g,
      0.2126 - 0.2126 * g,
      0.7152 - 0.7152 * g,
      0.0722 + 0.9278 * g,
    ];
    m = multiply3x3(grayMat, m);
  }

  if (params.sepia > 0) {
    const p = params.sepia;
    const inv = 1 - p;
    const sepMat = [
      0.393 * p + inv,
      0.769 * p,
      0.189 * p,
      0.349 * p,
      0.686 * p + inv,
      0.168 * p,
      0.272 * p,
      0.534 * p,
      0.131 * p + inv,
    ];
    m = multiply3x3(sepMat, m);
  }

  return m;
}

/**
 * Deterministic fast PRNG for film grain so repeated renders are visually steady.
 */
function grainNoise(index: number): number {
  let x = (index + 1) * 374761393;
  x = (x ^ (x >> 13)) * 1274126177;
  x = x ^ (x >> 16);
  return ((x & 0xff) / 127.5) - 1;
}

/**
 * Pure RGBA pixel processor so unit tests and Canvas can share the exact math.
 */
export function applyPixelFilterToBuffer(
  data: Uint8ClampedArray,
  params: PixelFilterParams,
  adjustments: ImageAdjustments = DEFAULT_ADJUSTMENTS
) {
  const isNoop =
    params.brightness === 1 &&
    params.contrast === 1 &&
    params.saturate === 1 &&
    params.sepia === 0 &&
    params.grayscale === 0 &&
    params.hueRotate === 0 &&
    adjustments.brightness === 1 &&
    adjustments.contrast === 1 &&
    adjustments.warmth === 0 &&
    adjustments.grain === 0;

  if (isNoop) return;

  const m = buildColorMatrix(params);
  const b = params.brightness * adjustments.brightness;
  const c = params.contrast * adjustments.contrast;
  const offset = 128 * (1 - c);
  const warmth = adjustments.warmth;
  const grain = adjustments.grain;

  const m0 = m[0] * b * c;
  const m1 = m[1] * b * c;
  const m2 = m[2] * b * c;
  const m3 = m[3] * b * c;
  const m4 = m[4] * b * c;
  const m5 = m[5] * b * c;
  const m6 = m[6] * b * c;
  const m7 = m[7] * b * c;
  const m8 = m[8] * b * c;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const bl = data[i + 2];

    const n = grain > 0 ? grainNoise(i >> 2) * grain : 0;

    data[i] = clamp255(m0 * r + m1 * g + m2 * bl + offset + warmth + n);
    data[i + 1] = clamp255(
      m3 * r + m4 * g + m5 * bl + offset + warmth * 0.25 + n
    );
    data[i + 2] = clamp255(m6 * r + m7 * g + m8 * bl + offset - warmth + n);
  }
}

/**
 * Apply pixel-level filter & fine-tuning adjustments onto Canvas 2D ImageData.
 */
export function applyFilterToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: PixelFilterParams,
  adjustments: ImageAdjustments = DEFAULT_ADJUSTMENTS
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  applyPixelFilterToBuffer(imageData.data, params, adjustments);
  ctx.putImageData(imageData, 0, 0);
}
