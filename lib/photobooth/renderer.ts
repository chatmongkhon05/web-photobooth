import { applyFilterToCanvas } from "./filterPixels";
import type {
  AspectRatioMode,
  FilterOption,
  FontOption,
  FrameOption,
  LayoutId,
  PlacedSticker,
} from "./presets";

export interface SlotRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutGeometry {
  canvasWidth: number;
  canvasHeight: number;
  slots: SlotRect[];
  footerCenterY: number;
  borderRadius: number;
}

export interface CustomFrameOverride {
  bg: string;
  text: string;
  accent: string;
}

export interface RenderStripOptions {
  photos: string[];
  layoutId: LayoutId;
  aspectMode: AspectRatioMode;
  filter: FilterOption;
  frame: FrameOption;
  customOverride?: CustomFrameOverride | null;
  caption: string;
  font: FontOption;
  showDate: boolean;
  stickers: PlacedSticker[];
  mimeType?: "image/png" | "image/jpeg";
  quality?: number;
}

export function getLayoutGeometry(
  layoutId: LayoutId,
  aspectMode: AspectRatioMode
): LayoutGeometry {
  const isPortrait = aspectMode === "portrait";

  if (layoutId === "polaroid") {
    const canvasWidth = 680;
    const padding = 48;
    const photoWidth = canvasWidth - padding * 2;
    const photoHeight = isPortrait ? 760 : 440;
    const footerSpace = 210;
    const canvasHeight = padding + photoHeight + footerSpace;

    return {
      canvasWidth,
      canvasHeight,
      slots: [{ x: padding, y: padding, width: photoWidth, height: photoHeight }],
      footerCenterY: padding + photoHeight + footerSpace / 2,
      borderRadius: 14,
    };
  }

  if (layoutId === "grid-2x2") {
    const canvasWidth = 860;
    const padding = 44;
    const gap = 22;
    const photoWidth = (canvasWidth - padding * 2 - gap) / 2;
    const photoHeight = isPortrait
      ? Math.round(photoWidth * (4 / 3))
      : Math.round(photoWidth * (3 / 4));
    const footerSpace = 170;
    const canvasHeight = padding + photoHeight * 2 + gap + footerSpace;

    const slots: SlotRect[] = [
      { x: padding, y: padding, width: photoWidth, height: photoHeight },
      {
        x: padding + photoWidth + gap,
        y: padding,
        width: photoWidth,
        height: photoHeight,
      },
      {
        x: padding,
        y: padding + photoHeight + gap,
        width: photoWidth,
        height: photoHeight,
      },
      {
        x: padding + photoWidth + gap,
        y: padding + photoHeight + gap,
        width: photoWidth,
        height: photoHeight,
      },
    ];

    return {
      canvasWidth,
      canvasHeight,
      slots,
      footerCenterY: padding + photoHeight * 2 + gap + footerSpace / 2,
      borderRadius: 12,
    };
  }

  if (layoutId === "strip-4") {
    const canvasWidth = 560;
    const padding = 40;
    const gap = 20;
    const photoWidth = canvasWidth - padding * 2;
    const photoHeight = isPortrait ? 520 : 350;
    const footerSpace = 170;
    const canvasHeight = padding + (photoHeight + gap) * 4 - gap + footerSpace;

    const slots: SlotRect[] = Array.from({ length: 4 }, (_, i) => ({
      x: padding,
      y: padding + i * (photoHeight + gap),
      width: photoWidth,
      height: photoHeight,
    }));

    return {
      canvasWidth,
      canvasHeight,
      slots,
      footerCenterY: canvasHeight - footerSpace / 2,
      borderRadius: 12,
    };
  }

  // Default: strip-3
  const canvasWidth = 600;
  const padding = 44;
  const gap = 24;
  const photoWidth = canvasWidth - padding * 2;
  const photoHeight = isPortrait ? 680 : 385;
  const footerSpace = 190;
  const canvasHeight = padding + (photoHeight + gap) * 3 - gap + footerSpace;

  const slots: SlotRect[] = Array.from({ length: 3 }, (_, i) => ({
    x: padding,
    y: padding + i * (photoHeight + gap),
    width: photoWidth,
    height: photoHeight,
  }));

  return {
    canvasWidth,
    canvasHeight,
    slots,
    footerCenterY: canvasHeight - footerSpace / 2,
    borderRadius: 12,
  };
}

function drawFramePattern(
  ctx: CanvasRenderingContext2D,
  frame: FrameOption,
  bgColor: string,
  width: number,
  height: number
) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  if (frame.pattern === "gingham") {
    const size = 30;
    ctx.fillStyle = frame.patternColor;
    for (let x = 0; x < width; x += size) {
      for (let y = 0; y < height; y += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  } else if (frame.pattern === "checker") {
    const size = 28;
    ctx.fillStyle = frame.patternColor;
    for (let x = 0; x < width; x += size) {
      for (let y = 0; y < height; y += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 1) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  } else if (frame.pattern === "polka") {
    const step = 36;
    ctx.fillStyle = frame.patternColor;
    for (let y = 18; y < height; y += step) {
      const offsetX = (Math.floor(y / step) % 2) * (step / 2);
      for (let x = 18 + offsetX; x < width; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (frame.pattern === "starlight") {
    ctx.fillStyle = frame.patternColor;
    for (let y = 28; y < height; y += 54) {
      for (let x = 22; x < width; x += 54) {
        ctx.beginPath();
        ctx.moveTo(x, y - 6);
        ctx.quadraticCurveTo(x, y, x + 6, y);
        ctx.quadraticCurveTo(x, y, x, y + 6);
        ctx.quadraticCurveTo(x, y, x - 6, y);
        ctx.quadraticCurveTo(x, y, x, y - 6);
        ctx.fill();
      }
    }
  } else if (frame.pattern === "filmstrip") {
    ctx.fillStyle = frame.patternColor;
    const holeW = 16;
    const holeH = 24;
    for (let y = 24; y < height - 24; y += 44) {
      ctx.beginPath();
      ctx.roundRect(10, y, holeW, holeH, 4);
      ctx.roundRect(width - 10 - holeW, y, holeW, holeH, 4);
      ctx.fill();
    }
  }
}

function drawCroppedFilteredImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  rect: SlotRect,
  radius: number,
  filter: FilterOption
) {
  const imgRatio = img.width / img.height;
  const targetRatio = rect.width / rect.height;

  let sx = 0;
  let sy = 0;
  let sWidth = img.width;
  let sHeight = img.height;

  if (imgRatio > targetRatio) {
    sWidth = img.height * targetRatio;
    sx = (img.width - sWidth) / 2;
  } else if (imgRatio < targetRatio) {
    sHeight = img.width / targetRatio;
    sy = (img.height - sHeight) / 2;
  }

  // Render slot into an isolated offscreen canvas first, then apply pixel filter
  // so every browser (including iOS Safari) gets identical color output.
  const offscreen = document.createElement("canvas");
  offscreen.width = Math.round(rect.width);
  offscreen.height = Math.round(rect.height);
  const offCtx = offscreen.getContext("2d");
  if (!offCtx) return;

  offCtx.drawImage(
    img,
    sx,
    sy,
    sWidth,
    sHeight,
    0,
    0,
    offscreen.width,
    offscreen.height
  );

  applyFilterToCanvas(offCtx, offscreen.width, offscreen.height, filter.pixel);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, radius);
  ctx.clip();
  ctx.drawImage(offscreen, rect.x, rect.y, rect.width, rect.height);
  ctx.restore();
}

function resolveCanvasFontFamily(font: FontOption): string {
  if (typeof window === "undefined") return font.canvasFont;
  const varName = font.cssVar.replace(/^var\((.+)\)$/, "$1");
  const computed = getComputedStyle(document.body)
    .getPropertyValue(varName)
    .trim();
  return computed || font.canvasFont;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function renderPhotoboothStrip(
  canvas: HTMLCanvasElement,
  options: RenderStripOptions
): Promise<string> {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context not available");
  }

  const geometry = getLayoutGeometry(options.layoutId, options.aspectMode);
  canvas.width = geometry.canvasWidth;
  canvas.height = geometry.canvasHeight;

  const activeBg =
    options.frame.allowCustomBg && options.customOverride
      ? options.customOverride.bg
      : options.frame.bg;
  const activeText =
    options.frame.allowCustomBg && options.customOverride
      ? options.customOverride.text
      : options.frame.text;
  const activeAccent =
    options.frame.allowCustomBg && options.customOverride
      ? options.customOverride.accent
      : options.frame.accent;

  drawFramePattern(
    ctx,
    options.frame,
    activeBg,
    geometry.canvasWidth,
    geometry.canvasHeight
  );

  const loadedImgs = await Promise.all(options.photos.map(loadImage));

  geometry.slots.forEach((slot, index) => {
    const img = loadedImgs[index % loadedImgs.length];
    if (!img) return;

    drawCroppedFilteredImage(
      ctx,
      img,
      slot,
      geometry.borderRadius,
      options.filter
    );

    ctx.save();
    ctx.strokeStyle =
      options.frame.pattern === "filmstrip" || activeBg === "#18181b"
        ? "rgba(255,255,255,0.22)"
        : "rgba(15,23,42,0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(
      slot.x,
      slot.y,
      slot.width,
      slot.height,
      geometry.borderRadius
    );
    ctx.stroke();
    ctx.restore();
  });

  // Footer accent line + caption + optional date stamp
  const centerX = geometry.canvasWidth / 2;
  const textBaseY = geometry.footerCenterY;

  ctx.save();
  ctx.strokeStyle = activeAccent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 36, textBaseY - 34);
  ctx.lineTo(centerX + 36, textBaseY - 34);
  ctx.stroke();

  const fontFamily = resolveCanvasFontFamily(options.font);
  const rawCaption = options.caption.trim() || "STUDIO ARCHIVE";
  const displayCaption = options.font.uppercase
    ? rawCaption.toUpperCase()
    : rawCaption;
  const fontSize = options.font.id === "handwritten" ? 34 : 26;
  const fontWeight = options.font.id === "handwritten" ? "700" : "800";

  ctx.fillStyle = activeText;
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(displayCaption, centerX, options.showDate ? textBaseY + 2 : textBaseY + 12);

  if (options.showDate) {
    ctx.globalAlpha = 0.65;
    ctx.font = "500 15px monospace";
    const dateStr = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
    const shotLabel = String(geometry.slots.length).padStart(2, "0");
    ctx.fillText(
      `${dateStr}  •  ${shotLabel} ${geometry.slots.length === 1 ? "EXPOSURE" : "EXPOSURES"}`,
      centerX,
      textBaseY + 36
    );
  }
  ctx.restore();

  // Render stickers on top using normalized coordinates
  for (const sticker of options.stickers) {
    ctx.save();
    const px = sticker.x * geometry.canvasWidth;
    const py = sticker.y * geometry.canvasHeight;
    ctx.translate(px, py);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    const size = Math.round(52 * sticker.scale);
    ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillText(sticker.emoji, 0, 0);
    ctx.restore();
  }

  return canvas.toDataURL(
    options.mimeType ?? "image/png",
    options.quality ?? 0.94
  );
}
