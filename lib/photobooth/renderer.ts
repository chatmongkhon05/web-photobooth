import { applyFilterToCanvas } from "./filterPixels";
import {
  DEFAULT_ADJUSTMENTS,
  type AspectRatioMode,
  type DoodleStroke,
  type FilterOption,
  type FontOption,
  type FrameOption,
  type ImageAdjustments,
  type LayoutId,
  type OverlayId,
  type PlacedSticker,
  type SlotCropOffset,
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
  adjustments?: ImageAdjustments;
  cropOffsets?: SlotCropOffset[];
  frame: FrameOption;
  customOverride?: CustomFrameOverride | null;
  overlayId?: OverlayId;
  customOverlayUrl?: string | null;
  caption: string;
  font: FontOption;
  showDate: boolean;
  stickers: PlacedSticker[];
  doodleStrokes?: DoodleStroke[];
  slotCache?: Map<string, HTMLCanvasElement>;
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

function getFilteredSlotCanvas(
  src: string,
  img: HTMLImageElement,
  rect: SlotRect,
  filter: FilterOption,
  adjustments: ImageAdjustments,
  cropOffset: SlotCropOffset,
  slotCache?: Map<string, HTMLCanvasElement>
): HTMLCanvasElement | null {
  const targetW = Math.round(rect.width);
  const targetH = Math.round(rect.height);
  const cacheKey = `${src.slice(0, 64)}_${src.length}_${targetW}x${targetH}_${filter.id}_${adjustments.brightness}_${adjustments.contrast}_${adjustments.warmth}_${adjustments.grain}_${cropOffset.x}_${cropOffset.y}`;

  const cached = slotCache?.get(cacheKey);
  if (cached) return cached;

  const imgRatio = img.width / img.height;
  const targetRatio = rect.width / rect.height;

  let sWidth = img.width;
  let sHeight = img.height;

  if (imgRatio > targetRatio) {
    sWidth = img.height * targetRatio;
  } else if (imgRatio < targetRatio) {
    sHeight = img.width / targetRatio;
  }

  // Give slight headroom when panning so offset works even on matching ratios
  if (cropOffset.x !== 0 || cropOffset.y !== 0) {
    sWidth *= 0.88;
    sHeight *= 0.88;
  }

  const maxShiftX = Math.max(0, (img.width - sWidth) / 2);
  const maxShiftY = Math.max(0, (img.height - sHeight) / 2);
  const sx = (img.width - sWidth) / 2 - cropOffset.x * maxShiftX;
  const sy = (img.height - sHeight) / 2 - cropOffset.y * maxShiftY;

  const offscreen = document.createElement("canvas");
  offscreen.width = targetW;
  offscreen.height = targetH;
  const offCtx = offscreen.getContext("2d");
  if (!offCtx) return null;

  offCtx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);
  applyFilterToCanvas(offCtx, targetW, targetH, filter.pixel, adjustments);

  if (slotCache) {
    // Cap cache size to prevent unbounded memory growth during a long session
    if (slotCache.size > 48) {
      slotCache.clear();
    }
    slotCache.set(cacheKey, offscreen);
  }

  return offscreen;
}

function drawBuiltInOverlay(
  ctx: CanvasRenderingContext2D,
  overlayId: OverlayId,
  geometry: LayoutGeometry,
  accentColor: string,
  textColor: string
) {
  if (overlayId === "none") return;
  const { canvasWidth: w, canvasHeight: h, slots } = geometry;

  ctx.save();
  if (overlayId === "magazine") {
    // Top editorial header & thin outer magazine border
    ctx.strokeStyle = textColor;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.globalAlpha = 0.9;
    ctx.fillStyle = accentColor;
    ctx.fillRect(26, 20, 128, 22);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 11px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ISSUE NO. 01", 90, 31);

    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.65;
    ctx.textAlign = "right";
    ctx.fillText("PHOTO BOOTH EDITION", w - 26, 31);
  } else if (overlayId === "washi-tape") {
    // Diagonal translucent masking tapes on the corners of each photo slot
    slots.forEach((slot, idx) => {
      const corners =
        idx % 2 === 0
          ? [
              { x: slot.x + 14, y: slot.y + 4, angle: -0.45, color: "rgba(251, 191, 36, 0.55)" },
              {
                x: slot.x + slot.width - 14,
                y: slot.y + slot.height - 4,
                angle: -0.45,
                color: "rgba(129, 140, 248, 0.52)",
              },
            ]
          : [
              {
                x: slot.x + slot.width - 14,
                y: slot.y + 4,
                angle: 0.45,
                color: "rgba(244, 114, 182, 0.5)",
              },
              {
                x: slot.x + 14,
                y: slot.y + slot.height - 4,
                angle: 0.45,
                color: "rgba(56, 189, 248, 0.5)",
              },
            ];

      corners.forEach((t) => {
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(t.angle);
        ctx.fillStyle = t.color;
        ctx.fillRect(-34, -9, 68, 18);
        ctx.restore();
      });
    });
  } else if (overlayId === "y2k-hud") {
    // Retro camcorder REC indicator + viewfinder brackets on each photo
    slots.forEach((slot, idx) => {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 2;
      const m = 14;
      const b = 16;

      // 4 corner brackets
      ctx.beginPath();
      ctx.moveTo(slot.x + m, slot.y + m + b);
      ctx.lineTo(slot.x + m, slot.y + m);
      ctx.lineTo(slot.x + m + b, slot.y + m);

      ctx.moveTo(slot.x + slot.width - m - b, slot.y + m);
      ctx.lineTo(slot.x + slot.width - m, slot.y + m);
      ctx.lineTo(slot.x + slot.width - m, slot.y + m + b);

      ctx.moveTo(slot.x + m, slot.y + slot.height - m - b);
      ctx.lineTo(slot.x + m, slot.y + slot.height - m);
      ctx.lineTo(slot.x + m + b, slot.y + slot.height - m);

      ctx.moveTo(slot.x + slot.width - m - b, slot.y + slot.height - m);
      ctx.lineTo(slot.x + slot.width - m, slot.y + slot.height - m);
      ctx.lineTo(slot.x + slot.width - m, slot.y + slot.height - m - b);
      ctx.stroke();

      if (idx === 0) {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(slot.x + 28, slot.y + 30, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = "700 12px monospace";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("REC", slot.x + 39, slot.y + 30);
      }

      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = "600 11px monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(`00:0${idx + 1}:14`, slot.x + slot.width - 18, slot.y + slot.height - 16);
      ctx.restore();
    });
  } else if (overlayId === "coquette") {
    // Delicate inner border + crisp vector ribbon bow accents
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.roundRect(16, 16, w - 32, h - 32, 18);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.globalAlpha = 1;
    [32, w - 32].forEach((bx) => {
      const by = 30;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = "#f472b6";
      ctx.strokeStyle = "#831843";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-8, -10, -18, -8, -14, 3);
      ctx.bezierCurveTo(-11, 10, -3, 6, 0, 2);
      ctx.bezierCurveTo(3, 6, 11, 10, 14, 3);
      ctx.bezierCurveTo(18, -8, 8, -10, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 1, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#fbcfe8";
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }
  ctx.restore();
}

function drawDoodleStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: DoodleStroke[],
  width: number,
  height: number
) {
  if (strokes.length === 0) return;
  const scaleFactor = width / 600;

  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = Math.max(1.5, stroke.width * scaleFactor);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x * width, stroke.points[0].y * height);
    for (let i = 1; i < stroke.points.length - 1; i++) {
      const xc = ((stroke.points[i].x + stroke.points[i + 1].x) / 2) * width;
      const yc = ((stroke.points[i].y + stroke.points[i + 1].y) / 2) * height;
      ctx.quadraticCurveTo(
        stroke.points[i].x * width,
        stroke.points[i].y * height,
        xc,
        yc
      );
    }
    const last = stroke.points[stroke.points.length - 1];
    ctx.lineTo(last.x * width, last.y * height);
    ctx.stroke();
    ctx.restore();
  }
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

  const adjustments = options.adjustments ?? DEFAULT_ADJUSTMENTS;
  const cropOffsets = options.cropOffsets ?? [];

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
    const src = options.photos[index % options.photos.length];
    const img = loadedImgs[index % loadedImgs.length];
    if (!img || !src) return;

    const offset = cropOffsets[index] ?? { x: 0, y: 0 };
    const slotCanvas = getFilteredSlotCanvas(
      src,
      img,
      slot,
      options.filter,
      adjustments,
      offset,
      options.slotCache
    );

    if (slotCanvas) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(
        slot.x,
        slot.y,
        slot.width,
        slot.height,
        geometry.borderRadius
      );
      ctx.clip();
      ctx.drawImage(slotCanvas, slot.x, slot.y, slot.width, slot.height);
      ctx.restore();
    }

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

  // Built-in vector overlay
  drawBuiltInOverlay(
    ctx,
    options.overlayId ?? "none",
    geometry,
    activeAccent,
    activeText
  );

  // User-uploaded transparent PNG frame overlay
  if (options.customOverlayUrl) {
    try {
      const overlayImg = await loadImage(options.customOverlayUrl);
      ctx.drawImage(
        overlayImg,
        0,
        0,
        geometry.canvasWidth,
        geometry.canvasHeight
      );
    } catch {
      // Ignore malformed overlay image
    }
  }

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
  const rawCaption = options.caption.trim() || "PHOTO BOOTH";
  const displayCaption = options.font.uppercase
    ? rawCaption.toUpperCase()
    : rawCaption;
  const fontSize = options.font.id === "handwritten" ? 34 : 26;
  const fontWeight = options.font.id === "handwritten" ? "700" : "800";

  ctx.fillStyle = activeText;
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    displayCaption,
    centerX,
    options.showDate ? textBaseY + 2 : textBaseY + 12
  );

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
      `${dateStr}  •  ${shotLabel} ${
        geometry.slots.length === 1 ? "EXPOSURE" : "EXPOSURES"
      }`,
      centerX,
      textBaseY + 36
    );
  }
  ctx.restore();

  // Freehand doodle strokes
  drawDoodleStrokes(
    ctx,
    options.doodleStrokes ?? [],
    geometry.canvasWidth,
    geometry.canvasHeight
  );

  // Stickers (preload SVG vector stickers; reset alpha & fillStyle so emoji stickers are never faint)
  const stickerImgMap = new Map<string, HTMLImageElement>();
  const svgStickers = options.stickers.filter((s) => Boolean(s.svgDataUrl));
  if (svgStickers.length > 0) {
    await Promise.all(
      svgStickers.map(async (s) => {
        if (!s.svgDataUrl || stickerImgMap.has(s.svgDataUrl)) return;
        try {
          const img = await loadImage(s.svgDataUrl);
          stickerImgMap.set(s.svgDataUrl, img);
        } catch {
          // Fallback to emoji text if SVG image load fails
        }
      })
    );
  }

  for (const sticker of options.stickers) {
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000000";
    const px = sticker.x * geometry.canvasWidth;
    const py = sticker.y * geometry.canvasHeight;
    ctx.translate(px, py);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    const size = Math.round(52 * sticker.scale);
    ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    const svgImg = sticker.svgDataUrl
      ? stickerImgMap.get(sticker.svgDataUrl)
      : undefined;

    if (svgImg) {
      const drawSize = Math.round(size * 1.18);
      ctx.drawImage(svgImg, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    } else {
      ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sticker.emoji, 0, 0);
    }
    ctx.restore();
  }

  return canvas.toDataURL(
    options.mimeType ?? "image/png",
    options.quality ?? 0.94
  );
}

/**
 * Compose a 4x6 inch (1200x1800px at 300 DPI) print-ready sheet.
 * Strip layouts are duplicated 2-up side-by-side with a center cut guide.
 */
export async function renderPrintSheet4x6(
  canvas: HTMLCanvasElement,
  stripDataUrl: string,
  layoutId: LayoutId
): Promise<string> {
  const sheetW = 1200;
  const sheetH = 1800;
  canvas.width = sheetW;
  canvas.height = sheetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, sheetW, sheetH);

  const stripImg = await loadImage(stripDataUrl);
  const isTwoUp = layoutId === "strip-3" || layoutId === "strip-4";

  if (isTwoUp) {
    const colW = sheetW / 2;
    const marginY = 60;
    const maxH = sheetH - marginY * 2;
    const maxW = colW - 64;
    const ratio = stripImg.width / stripImg.height;
    let drawH = maxH;
    let drawW = drawH * ratio;
    if (drawW > maxW) {
      drawW = maxW;
      drawH = drawW / ratio;
    }

    const y = (sheetH - drawH) / 2;
    const leftX = (colW - drawW) / 2;
    const rightX = colW + (colW - drawW) / 2;

    ctx.drawImage(stripImg, leftX, y, drawW, drawH);
    ctx.drawImage(stripImg, rightX, y, drawW, drawH);

    // Center dashed cut guide
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(sheetW / 2, 24);
    ctx.lineTo(sheetW / 2, sheetH - 24);
    ctx.stroke();
    ctx.restore();
  } else {
    const margin = 80;
    const maxW = sheetW - margin * 2;
    const maxH = sheetH - margin * 2;
    const ratio = stripImg.width / stripImg.height;
    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    ctx.drawImage(
      stripImg,
      (sheetW - drawW) / 2,
      (sheetH - drawH) / 2,
      drawW,
      drawH
    );
  }

  return canvas.toDataURL("image/png");
}

/**
 * Render an animated Live Motion Strip video looping through burst frames.
 */
export async function exportLiveMotionVideo(
  options: Omit<RenderStripOptions, "photos" | "slotCache">,
  burstFramesBySlot: string[][],
  fallbackPhotos: string[]
): Promise<{ blob: Blob; extension: "mp4" | "webm" }> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("เบราว์เซอร์นี้ไม่รองรับการบันทึกวิดีโอ");
  }

  const canvas = document.createElement("canvas");
  if (typeof canvas.captureStream !== "function") {
    throw new Error("เบราว์เซอร์นี้ไม่รองรับ Canvas captureStream");
  }

  const preferredMimes: Array<{ mime: string; ext: "mp4" | "webm" }> = [
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
  ];
  const chosen = preferredMimes.find((m) =>
    MediaRecorder.isTypeSupported(m.mime)
  );
  if (!chosen) {
    throw new Error("ไม่พบรูปแบบวิดีโอที่เบราว์เซอร์รองรับ");
  }

  const maxFrames = Math.max(
    1,
    ...burstFramesBySlot.map((arr) => arr?.length ?? 0)
  );
  // Pre-render each frame index into a DataURL / Image so playback timing is rock steady
  const frameCount = Math.max(maxFrames, 1);
  const renderedFrames: HTMLCanvasElement[] = [];
  const slotCache = new Map<string, HTMLCanvasElement>();

  for (let f = 0; f < frameCount; f++) {
    const framePhotos = fallbackPhotos.map((fallback, slotIdx) => {
      const burst = burstFramesBySlot[slotIdx];
      if (!burst || burst.length === 0) return fallback;
      return burst[f % burst.length];
    });

    const off = document.createElement("canvas");
    await renderPhotoboothStrip(off, {
      ...options,
      photos: framePhotos,
      slotCache,
    });
    renderedFrames.push(off);
  }

  const first = renderedFrames[0];
  canvas.width = first.width;
  canvas.height = first.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context error");

  ctx.drawImage(first, 0, 0);

  const stream = canvas.captureStream(8);
  const recorder = new MediaRecorder(stream, {
    mimeType: chosen.mime,
    videoBitsPerSecond: 3_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: chosen.mime }));
    };
  });

  recorder.start();

  // Loop 3 times at ~125ms per frame (~2.4s video)
  const totalSteps = frameCount * 3;
  for (let step = 0; step < totalSteps; step++) {
    const frameCanvas = renderedFrames[step % frameCount];
    ctx.drawImage(frameCanvas, 0, 0);
    await new Promise((r) => setTimeout(r, 130));
  }

  recorder.stop();
  const blob = await done;
  stream.getTracks().forEach((t) => t.stop());

  return { blob, extension: chosen.ext };
}
