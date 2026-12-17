"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  BookmarkPlus,
  Calendar,
  Camera,
  Check,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Minus,
  Move,
  PenTool,
  Play,
  Plus,
  Printer,
  RotateCcw,
  RotateCw,
  Share2,
  Sliders,
  Smile,
  Sparkles,
  Square,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import {
  CAPTION_FONTS,
  CUSTOM_BG_SWATCHES,
  DEFAULT_ADJUSTMENTS,
  DOODLE_COLORS,
  DOODLE_WIDTHS,
  FILTERS,
  FRAMES,
  LAYOUTS,
  OVERLAY_PRESETS,
  STICKER_PRESETS,
  type AspectRatioMode,
  type DoodleStroke,
  type FilterOption,
  type FontOption,
  type FrameOption,
  type ImageAdjustments,
  type LayoutOption,
  type OverlayId,
  type PlacedSticker,
  type SlotCropOffset,
  type StickerPreset,
} from "@/lib/photobooth/presets";
import { KittyBadge } from "@/components/StudioMascots";
import {
  exportLiveMotionVideo,
  getLayoutGeometry,
  renderPhotoboothStrip,
  renderPrintSheet4x6,
  type CustomFrameOverride,
} from "@/lib/photobooth/renderer";

interface StripEditorProps {
  photos: string[];
  burstFramesBySlot: string[][];
  activeLayout: LayoutOption;
  aspectMode: AspectRatioMode;
  selectedFilter: FilterOption;
  adjustments: ImageAdjustments;
  cropOffsets: SlotCropOffset[];
  selectedFrame: FrameOption;
  customBg: CustomFrameOverride | null;
  overlayId: OverlayId;
  customOverlayUrl: string | null;
  caption: string;
  selectedFont: FontOption;
  showDate: boolean;
  stickers: PlacedSticker[];
  doodleStrokes: DoodleStroke[];
  onSelectLayout: (layout: LayoutOption) => void;
  onSelectFilter: (filter: FilterOption) => void;
  onChangeAdjustments: (next: ImageAdjustments) => void;
  onChangeCropOffset: (slotIndex: number, offset: SlotCropOffset) => void;
  onSelectFrame: (frame: FrameOption) => void;
  onSelectCustomBg: (override: CustomFrameOverride | null) => void;
  onSelectOverlay: (id: OverlayId) => void;
  onChangeCustomOverlay: (dataUrl: string | null) => void;
  onChangeCaption: (val: string) => void;
  onSelectFont: (font: FontOption) => void;
  onToggleShowDate: () => void;
  onChangeStickers: (stickers: PlacedSticker[]) => void;
  onChangeDoodleStrokes: (strokes: DoodleStroke[]) => void;
  onRetakeSingleSlot: (slotIndex: number) => void;
  onSwapSlots: (a: number, b: number) => void;
  onResetAll: () => void;
  onSaveToHistory: (dataUrl: string) => void;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

let stickerSeq = 0;
function createPlacedSticker(preset: StickerPreset): PlacedSticker {
  stickerSeq += 1;
  const jitterX = (((stickerSeq * 37) % 17) - 8) * 0.01;
  const jitterY = (((stickerSeq * 53) % 17) - 8) * 0.01;
  const angle = ((stickerSeq * 29) % 21) - 10;
  return {
    id: `stk-${stickerSeq}-${Math.random().toString(36).slice(2, 6)}`,
    emoji: preset.emoji,
    svgDataUrl: preset.svgDataUrl,
    x: clamp(0.5 + jitterX, 0.12, 0.88),
    y: clamp(0.5 + jitterY, 0.12, 0.88),
    scale: 1,
    rotation: angle,
  };
}

let strokeSeq = 0;
function createDoodleStroke(
  color: string,
  width: number,
  point: { x: number; y: number }
): DoodleStroke {
  strokeSeq += 1;
  return {
    id: `drw-${strokeSeq}`,
    color,
    width,
    points: [point],
  };
}

export function StripEditor({
  photos,
  burstFramesBySlot,
  activeLayout,
  aspectMode,
  selectedFilter,
  adjustments,
  cropOffsets,
  selectedFrame,
  customBg,
  overlayId,
  customOverlayUrl,
  caption,
  selectedFont,
  showDate,
  stickers,
  doodleStrokes,
  onSelectLayout,
  onSelectFilter,
  onChangeAdjustments,
  onChangeCropOffset,
  onSelectFrame,
  onSelectCustomBg,
  onSelectOverlay,
  onChangeCustomOverlay,
  onChangeCaption,
  onSelectFont,
  onToggleShowDate,
  onChangeStickers,
  onChangeDoodleStrokes,
  onRetakeSingleSlot,
  onSwapSlots,
  onResetAll,
  onSaveToHistory,
}: StripEditorProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const slotCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const overlayInputRef = useRef<HTMLInputElement | null>(null);

  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(
    null
  );
  const [previewWidth, setPreviewWidth] = useState<number>(260);
  const [editingCropSlot, setEditingCropSlot] = useState<number | null>(null);

  const [decorTab, setDecorTab] = useState<"stickers" | "draw">("stickers");
  const [penColor, setPenColor] = useState<string>(DOODLE_COLORS[0]);
  const [penWidth, setPenWidth] = useState<number>(DOODLE_WIDTHS[1].value);
  const [activeStroke, setActiveStroke] = useState<DoodleStroke | null>(null);

  const [isLivePreview, setIsLivePreview] = useState<boolean>(false);
  const [liveFrameIdx, setLiveFrameIdx] = useState<number>(0);
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  const [copied, setCopied] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [isPreviewExpanded, setIsPreviewExpanded] = useState<boolean>(false);

  const geometry = useMemo(
    () => getLayoutGeometry(activeLayout.id, aspectMode),
    [activeLayout.id, aspectMode]
  );

  const hasMotionFrames = useMemo(
    () =>
      burstFramesBySlot
        .slice(0, activeLayout.shotCount)
        .some((frames) => frames && frames.length > 1),
    [burstFramesBySlot, activeLayout.shotCount]
  );

  const maxMotionFrames = useMemo(
    () =>
      Math.max(
        1,
        ...burstFramesBySlot
          .slice(0, activeLayout.shotCount)
          .map((f) => f?.length ?? 0)
      ),
    [burstFramesBySlot, activeLayout.shotCount]
  );

  // Cycle live motion frame index when live preview is active
  useEffect(() => {
    if (!isLivePreview || !hasMotionFrames) return;
    const timer = window.setInterval(() => {
      setLiveFrameIdx((prev) => (prev + 1) % maxMotionFrames);
    }, 170);
    return () => window.clearInterval(timer);
  }, [isLivePreview, hasMotionFrames, maxMotionFrames]);

  useEffect(() => {
    const el = previewBoxRef.current;
    if (!el) return;
    const updateWidth = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) setPreviewWidth(rect.width);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [baseImage, activeLayout.id, isPreviewExpanded]);

  // Photos to display (either still shots or active motion frame)
  const displayPhotos = useMemo(() => {
    const sliced = photos.slice(0, activeLayout.shotCount);
    if (!isLivePreview || !hasMotionFrames) return sliced;
    return sliced.map((fallback, idx) => {
      const burst = burstFramesBySlot[idx];
      if (!burst || burst.length === 0) return fallback;
      return burst[liveFrameIdx % burst.length];
    });
  }, [
    photos,
    activeLayout.shotCount,
    isLivePreview,
    hasMotionFrames,
    burstFramesBySlot,
    liveFrameIdx,
  ]);

  // Render base strip (without stickers or live activeStroke; committed doodles baked cleanly)
  useEffect(() => {
    if (displayPhotos.length < activeLayout.shotCount) return;
    let cancelled = false;

    const run = async () => {
      setIsRendering(true);
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      try {
        const url = await renderPhotoboothStrip(canvas, {
          photos: displayPhotos,
          layoutId: activeLayout.id,
          aspectMode,
          filter: selectedFilter,
          adjustments,
          cropOffsets,
          frame: selectedFrame,
          customOverride: customBg,
          overlayId,
          customOverlayUrl,
          caption,
          font: selectedFont,
          showDate,
          stickers: [],
          doodleStrokes,
          slotCache: slotCacheRef.current,
        });
        if (!cancelled) {
          setBaseImage(url);
          setIsRendering(false);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) setIsRendering(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [
    displayPhotos,
    activeLayout.id,
    activeLayout.shotCount,
    aspectMode,
    selectedFilter,
    adjustments,
    cropOffsets,
    selectedFrame,
    customBg,
    overlayId,
    customOverlayUrl,
    caption,
    selectedFont,
    showDate,
    doodleStrokes,
  ]);

  const renderFinalWithStickers = async (
    mimeType: "image/png" | "image/jpeg" = "image/png"
  ): Promise<string | null> => {
    const canvas = exportCanvasRef.current;
    if (!canvas) return null;
    return renderPhotoboothStrip(canvas, {
      photos: photos.slice(0, activeLayout.shotCount),
      layoutId: activeLayout.id,
      aspectMode,
      filter: selectedFilter,
      adjustments,
      cropOffsets,
      frame: selectedFrame,
      customOverride: customBg,
      overlayId,
      customOverlayUrl,
      caption,
      font: selectedFont,
      showDate,
      stickers,
      doodleStrokes,
      slotCache: slotCacheRef.current,
      mimeType,
      quality: 0.94,
    });
  };

  const handleDownload = async (format: "png" | "jpeg") => {
    const mime = format === "png" ? "image/png" : "image/jpeg";
    const dataUrl = await renderFinalWithStickers(mime);
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `atelierbooth-${activeLayout.id}-${Date.now()}.${
      format === "png" ? "png" : "jpg"
    }`;
    link.href = dataUrl;
    link.click();
  };

  const handlePrint4x6 = async () => {
    const stripUrl = await renderFinalWithStickers("image/png");
    const canvas = exportCanvasRef.current;
    if (!stripUrl || !canvas) return;
    const sheetUrl = await renderPrintSheet4x6(
      canvas,
      stripUrl,
      activeLayout.id
    );
    const link = document.createElement("a");
    link.download = `atelierbooth-print-4x6-${Date.now()}.png`;
    link.href = sheetUrl;
    link.click();
  };

  const handleExportVideo = async () => {
    if (!hasMotionFrames || isExportingVideo) return;
    setIsExportingVideo(true);
    setVideoError(null);
    try {
      const { blob, extension } = await exportLiveMotionVideo(
        {
          layoutId: activeLayout.id,
          aspectMode,
          filter: selectedFilter,
          adjustments,
          cropOffsets,
          frame: selectedFrame,
          customOverride: customBg,
          overlayId,
          customOverlayUrl,
          caption,
          font: selectedFont,
          showDate,
          stickers,
          doodleStrokes,
        },
        burstFramesBySlot.slice(0, activeLayout.shotCount),
        photos.slice(0, activeLayout.shotCount)
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `atelierbooth-live-${Date.now()}.${extension}`;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setVideoError(
        err instanceof Error ? err.message : "ไม่สามารถสร้างวิดีโอได้"
      );
    } finally {
      setIsExportingVideo(false);
    }
  };

  const handleCopyClipboard = async () => {
    const dataUrl = await renderFinalWithStickers("image/png");
    if (!dataUrl) return;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
        return;
      }
    } catch {
      // Fallback
    }
    handleDownload("png");
  };

  const handleShare = async () => {
    const dataUrl = await renderFinalWithStickers("image/png");
    if (!dataUrl) return;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `atelierbooth-${Date.now()}.png`, {
        type: "image/png",
      });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: "My AtelierBooth Strip",
          files: [file],
        });
        return;
      }
    } catch {
      // Cancelled
    }
    handleDownload("png");
  };

  const handleSaveHistory = async () => {
    const dataUrl = await renderFinalWithStickers("image/jpeg");
    if (!dataUrl) return;
    onSaveToHistory(dataUrl);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleUploadCustomOverlay = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChangeCustomOverlay(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addSticker = (preset: StickerPreset) => {
    setDecorTab("stickers");
    const next = createPlacedSticker(preset);
    onChangeStickers([...stickers, next]);
    setSelectedStickerId(next.id);
  };

  const updateSelectedSticker = (patch: Partial<PlacedSticker>) => {
    if (!selectedStickerId) return;
    onChangeStickers(
      stickers.map((s) => (s.id === selectedStickerId ? { ...s, ...patch } : s))
    );
  };

  const removeSelectedSticker = () => {
    if (!selectedStickerId) return;
    onChangeStickers(stickers.filter((s) => s.id !== selectedStickerId));
    setSelectedStickerId(null);
  };

  const startDragSticker = (
    e: React.PointerEvent<HTMLButtonElement>,
    sticker: PlacedSticker
  ) => {
    if (decorTab === "draw") return;
    e.stopPropagation();
    e.preventDefault();
    setSelectedStickerId(sticker.id);

    const box = previewBoxRef.current;
    if (!box) return;

    const handleMove = (moveEvent: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      const nx = clamp((moveEvent.clientX - rect.left) / rect.width, 0.05, 0.95);
      const ny = clamp((moveEvent.clientY - rect.top) / rect.height, 0.05, 0.95);
      onChangeStickers(
        stickers.map((s) =>
          s.id === sticker.id ? { ...s, x: nx, y: ny } : s
        )
      );
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const startDrawing = (e: React.PointerEvent<HTMLDivElement>) => {
    if (decorTab !== "draw") return;
    const box = previewBoxRef.current;
    if (!box) return;

    e.preventDefault();
    const rect = box.getBoundingClientRect();
    const startPt = {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    };
    const stroke = createDoodleStroke(penColor, penWidth, startPt);
    setActiveStroke(stroke);

    const currentPoints = [startPt];

    const handleMove = (moveEvent: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const pt = {
        x: clamp((moveEvent.clientX - r.left) / r.width, 0, 1),
        y: clamp((moveEvent.clientY - r.top) / r.height, 0, 1),
      };
      currentPoints.push(pt);
      setActiveStroke({ ...stroke, points: [...currentPoints] });
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      if (currentPoints.length >= 2) {
        onChangeDoodleStrokes([
          ...doodleStrokes,
          { ...stroke, points: currentPoints },
        ]);
      }
      setActiveStroke(null);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const selectedSticker = stickers.find((s) => s.id === selectedStickerId);
  const maxPreviewWidthClass =
    activeLayout.id === "grid-2x2" || activeLayout.id === "polaroid"
      ? "max-w-[330px]"
      : "max-w-[260px]";

  const isAdjustmentsDefault =
    adjustments.brightness === DEFAULT_ADJUSTMENTS.brightness &&
    adjustments.contrast === DEFAULT_ADJUSTMENTS.contrast &&
    adjustments.warmth === DEFAULT_ADJUSTMENTS.warmth &&
    adjustments.grain === DEFAULT_ADJUSTMENTS.grain;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
      {/* Left: Interactive Print Preview (sticky compact bar on mobile, expandable for stickers/draw) */}
      <div className="lg:col-span-5 sticky top-14 sm:top-16 lg:top-24 z-20 flex flex-col items-center bg-[#fcfdfd]/95 lg:bg-[#fcfdfd] backdrop-blur-md p-3.5 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] border border-slate-200/80 shadow-lg shadow-slate-900/[0.05]">
        <div className="w-full flex items-center justify-between gap-2 mb-2.5 sm:mb-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-slate-400">
            <KittyBadge className="w-6 h-6" />
            Preview
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {hasMotionFrames && (
              <button
                type="button"
                onClick={() => setIsLivePreview((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                  isLivePreview
                    ? "bg-rose-500 text-white border-rose-500 shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-rose-300"
                }`}
                title="เล่นภาพเคลื่อนไหว Live Motion"
              >
                {isLivePreview ? (
                  <>
                    <Square className="w-2.5 h-2.5 fill-current" />
                    Stop Live
                  </>
                ) : (
                  <>
                    <Play className="w-2.5 h-2.5 fill-current" />
                    Live
                  </>
                )}
              </button>
            )}
            <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              {isRendering && !isLivePreview
                ? "Updating..."
                : selectedFilter.name}
            </span>
            <button
              type="button"
              onClick={() => setIsPreviewExpanded((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              title={isPreviewExpanded ? "ย่อพรีวิว" : "ขยายพรีวิว"}
            >
              {isPreviewExpanded ? (
                <>
                  <Minimize2 className="w-3 h-3" />
                  ย่อ
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" />
                  ขยาย
                </>
              )}
            </button>
          </div>
        </div>

        <canvas ref={previewCanvasRef} className="hidden" />
        <canvas ref={exportCanvasRef} className="hidden" />

        {baseImage && (
          <div
            className="p-2 sm:p-3 bg-slate-100/90 rounded-2xl border border-slate-200/70 max-w-full flex justify-center"
            onClick={() => setSelectedStickerId(null)}
          >
            <div
              ref={previewBoxRef}
              onPointerDown={startDrawing}
              style={{
                aspectRatio: `${geometry.canvasWidth} / ${geometry.canvasHeight}`,
              }}
              className={`relative select-none touch-none rounded-xl overflow-hidden shadow-lg ${
                isPreviewExpanded
                  ? `w-full ${maxPreviewWidthClass}`
                  : `h-[28dvh] sm:h-[34dvh] w-auto lg:h-auto lg:w-full ${maxPreviewWidthClass}`
              } ${decorTab === "draw" ? "cursor-crosshair" : ""}`}
            >
              <img
                src={baseImage}
                alt="Photobooth Result"
                draggable={false}
                className="w-full h-full object-contain block"
              />

              {/* Live SVG stroke preview while actively drawing */}
              {activeStroke && activeStroke.points.length >= 2 && (
                <svg
                  viewBox={`0 0 ${geometry.canvasWidth} ${geometry.canvasHeight}`}
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <polyline
                    fill="none"
                    stroke={activeStroke.color}
                    strokeWidth={
                      activeStroke.width * (geometry.canvasWidth / 600)
                    }
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={activeStroke.points
                      .map(
                        (p) =>
                          `${p.x * geometry.canvasWidth},${
                            p.y * geometry.canvasHeight
                          }`
                      )
                      .join(" ")}
                  />
                </svg>
              )}

              {stickers.map((stk) => {
                const isSelected =
                  decorTab === "stickers" && stk.id === selectedStickerId;
                const pxSize = Math.max(
                  14,
                  (52 * stk.scale * previewWidth) / geometry.canvasWidth
                );
                return (
                  <button
                    key={stk.id}
                    type="button"
                    onPointerDown={(e) => startDragSticker(e, stk)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (decorTab === "stickers") setSelectedStickerId(stk.id);
                    }}
                    style={{
                      left: `${stk.x * 100}%`,
                      top: `${stk.y * 100}%`,
                      fontSize: `${pxSize}px`,
                      lineHeight: 1,
                      transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
                    }}
                    className={`absolute rounded-lg p-1 transition-shadow ${
                      decorTab === "draw"
                        ? "pointer-events-none"
                        : "cursor-grab active:cursor-grabbing"
                    } ${
                      isSelected
                        ? "ring-2 ring-indigo-500 bg-white/25 backdrop-blur-[1px]"
                        : "hover:ring-1 hover:ring-indigo-300"
                    }`}
                    title="ลากเพื่อย้ายตำแหน่งสติกเกอร์"
                  >
                    {stk.svgDataUrl ? (
                      <img
                        src={stk.svgDataUrl}
                        alt={stk.emoji}
                        draggable={false}
                        style={{
                          width: `${Math.round(pxSize * 1.18)}px`,
                          height: `${Math.round(pxSize * 1.18)}px`,
                        }}
                        className="drop-shadow-md block pointer-events-none select-none"
                      />
                    ) : (
                      <span className="drop-shadow-md block">{stk.emoji}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p className="hidden sm:block text-[11px] text-slate-400 mt-3 text-center">
          {decorTab === "draw"
            ? "โหมดปากกา: ลากนิ้วหรือเมาส์บนภาพเพื่อวาดลายเส้น"
            : stickers.length > 0
            ? "ลากสติกเกอร์บนรูปเพื่อย้ายตำแหน่ง หรือแตะเพื่อปรับขนาดและหมุน"
            : "เพิ่มสติกเกอร์หรือสลับไปโหมดปากกาด้านขวาเพื่อตกแต่งเพิ่มเติม"}
        </p>
      </div>

      {/* Right: Studio Controls */}
      <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6 bg-[#fcfdfd] p-4 sm:p-8 rounded-2xl sm:rounded-[2rem] border border-slate-200/80 shadow-lg shadow-slate-900/[0.04]">
        {/* 0. Layout, Retake & Pan/Crop */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-indigo-600" />
              เลย์เอาต์ & แก้ไขรายช่อง
            </h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              {LAYOUTS.map((layout) => {
                const active = layout.id === activeLayout.id;
                return (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => onSelectLayout(layout)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                    }`}
                  >
                    {layout.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {Array.from({ length: activeLayout.shotCount }, (_, idx) => {
              const src = photos[idx];
              const nextIdx = (idx + 1) % activeLayout.shotCount;
              const isCropping = editingCropSlot === idx;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2 p-2 rounded-xl border transition ${
                    isCropping
                      ? "border-indigo-400 bg-indigo-50/50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <img
                    src={src}
                    alt={`Shot ${idx + 1}`}
                    style={{ filter: selectedFilter.value }}
                    className="w-10 h-10 rounded-lg object-cover shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-slate-700">
                      ช่อง 0{idx + 1}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <button
                        type="button"
                        onClick={() => onRetakeSingleSlot(idx)}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 text-[10px] font-semibold transition"
                        title={`ถ่ายซ่อมช่อง 0${idx + 1}`}
                      >
                        <Camera className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCropSlot(isCropping ? null : idx)
                        }
                        className={`p-1 rounded transition ${
                          isCropping
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700"
                        }`}
                        title={`เลื่อนตำแหน่งภาพช่อง 0${idx + 1}`}
                      >
                        <Move className="w-2.5 h-2.5" />
                      </button>
                      {activeLayout.shotCount > 1 && (
                        <button
                          type="button"
                          onClick={() => onSwapSlots(idx, nextIdx)}
                          className="p-1 rounded bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 transition"
                          title={`สลับกับช่อง 0${nextIdx + 1}`}
                        >
                          <ArrowLeftRight className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Slot Crop / Pan Controls */}
          {editingCropSlot !== null && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80">
              <span className="text-xs font-bold text-indigo-900">
                ปรับตำแหน่งภาพ ช่อง 0{editingCropSlot + 1}
              </span>
              <div className="flex items-center gap-1">
                {(
                  [
                    {
                      icon: ArrowLeft,
                      dx: -0.25,
                      dy: 0,
                      title: "เลื่อนซ้าย",
                    },
                    { icon: ArrowUp, dx: 0, dy: -0.25, title: "เลื่อนขึ้น" },
                    { icon: ArrowDown, dx: 0, dy: 0.25, title: "เลื่อนลง" },
                    {
                      icon: ArrowRight,
                      dx: 0.25,
                      dy: 0,
                      title: "เลื่อนขวา",
                    },
                  ] as const
                ).map((btn) => {
                  const Icon = btn.icon;
                  return (
                    <button
                      key={btn.title}
                      type="button"
                      onClick={() => {
                        const cur = cropOffsets[editingCropSlot] ?? {
                          x: 0,
                          y: 0,
                        };
                        onChangeCropOffset(editingCropSlot, {
                          x: clamp(cur.x + btn.dx, -1, 1),
                          y: clamp(cur.y + btn.dy, -1, 1),
                        });
                      }}
                      className="p-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                      title={btn.title}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    onChangeCropOffset(editingCropSlot, { x: 0, y: 0 })
                  }
                  className="px-2 py-1 rounded-lg bg-white border border-indigo-200 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 ml-1"
                >
                  กลาง
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCropSlot(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 1. Filters & Fine-Tune Adjustments */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            1. เลือกโทนสีและปรับแสงละเอียด
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {FILTERS.map((filter) => {
              const isActive = selectedFilter.id === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => onSelectFilter(filter)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition ${
                    isActive
                      ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 font-bold"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg bg-gradient-to-tr ${filter.preview} shrink-0 border border-black/10`}
                  />
                  <span className="text-xs truncate">{filter.name}</span>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                ปรับแสง & Film Grain
              </span>
              {!isAdjustmentsDefault && (
                <button
                  type="button"
                  onClick={() => onChangeAdjustments(DEFAULT_ADJUSTMENTS)}
                  className="text-[11px] font-semibold text-indigo-600 hover:underline"
                >
                  รีเซ็ตค่า
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
              <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                <span className="flex justify-between">
                  <span>ความสว่าง (Brightness)</span>
                  <span className="font-mono text-slate-400">
                    {Math.round(adjustments.brightness * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.75}
                  max={1.25}
                  step={0.02}
                  value={adjustments.brightness}
                  onChange={(e) =>
                    onChangeAdjustments({
                      ...adjustments,
                      brightness: Number(e.target.value),
                    })
                  }
                  className="accent-indigo-600"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                <span className="flex justify-between">
                  <span>คอนทราสต์ (Contrast)</span>
                  <span className="font-mono text-slate-400">
                    {Math.round(adjustments.contrast * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.75}
                  max={1.3}
                  step={0.02}
                  value={adjustments.contrast}
                  onChange={(e) =>
                    onChangeAdjustments({
                      ...adjustments,
                      contrast: Number(e.target.value),
                    })
                  }
                  className="accent-indigo-600"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                <span className="flex justify-between">
                  <span>อุณหภูมิสี (Warmth)</span>
                  <span className="font-mono text-slate-400">
                    {adjustments.warmth > 0
                      ? `+${adjustments.warmth}`
                      : adjustments.warmth}
                  </span>
                </span>
                <input
                  type="range"
                  min={-24}
                  max={24}
                  step={2}
                  value={adjustments.warmth}
                  onChange={(e) =>
                    onChangeAdjustments({
                      ...adjustments,
                      warmth: Number(e.target.value),
                    })
                  }
                  className="accent-indigo-600"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                <span className="flex justify-between">
                  <span>เกรนฟิล์ม (Film Grain)</span>
                  <span className="font-mono text-slate-400">
                    {adjustments.grain}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={28}
                  step={2}
                  value={adjustments.grain}
                  onChange={(e) =>
                    onChangeAdjustments({
                      ...adjustments,
                      grain: Number(e.target.value),
                    })
                  }
                  className="accent-indigo-600"
                />
              </label>
            </div>
          </div>
        </div>

        {/* 2. Frames, Custom Colors & PNG Overlays */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-indigo-600" />
            2. กรอบรูป & กรอบซ้อนทับ (Overlay)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {FRAMES.map((frame) => {
              const isActive = selectedFrame.id === frame.id;
              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => onSelectFrame(frame)}
                  className={`relative flex items-center gap-3 p-3 rounded-2xl border text-left transition ${
                    isActive
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/15"
                      : "border-slate-200 bg-white hover:border-indigo-300"
                  }`}
                >
                  <span
                    className={`w-9 h-12 rounded-lg border shrink-0 shadow-inner ${frame.swatchClass}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {frame.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 mt-0.5">
                      {frame.tag}
                    </p>
                  </div>
                  {isActive && (
                    <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedFrame.allowCustomBg && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-50/80 px-3.5 py-2.5 rounded-xl border border-slate-200/70">
              <span className="text-[11px] font-bold text-slate-500 mr-1">
                สีพื้นกรอบ:
              </span>
              {CUSTOM_BG_SWATCHES.map((swatch) => {
                const active = (customBg?.bg ?? selectedFrame.bg) === swatch.bg;
                return (
                  <button
                    key={swatch.label}
                    type="button"
                    onClick={() =>
                      onSelectCustomBg({
                        bg: swatch.bg,
                        text: swatch.text,
                        accent: swatch.accent,
                      })
                    }
                    className={`w-6 h-6 rounded-full border transition ${
                      active
                        ? "ring-2 ring-indigo-600 ring-offset-2 border-slate-400"
                        : "border-slate-300 hover:scale-110"
                    }`}
                    style={{ backgroundColor: swatch.bg }}
                    title={swatch.label}
                  />
                );
              })}
            </div>
          )}

          {/* Overlay Themes & Custom PNG Upload */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              Overlay:
            </span>
            {OVERLAY_PRESETS.map((ov) => {
              const active = overlayId === ov.id && !customOverlayUrl;
              return (
                <button
                  key={ov.id}
                  type="button"
                  onClick={() => {
                    onChangeCustomOverlay(null);
                    onSelectOverlay(ov.id);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  {ov.name}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => overlayInputRef.current?.click()}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                customOverlayUrl
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50"
              }`}
            >
              <Upload className="w-3 h-3" />
              {customOverlayUrl ? "เปลี่ยนกรอบ .PNG" : "อัปโหลดกรอบ .PNG"}
            </button>

            {customOverlayUrl && (
              <button
                type="button"
                onClick={() => onChangeCustomOverlay(null)}
                className="p-1 rounded-full text-rose-500 hover:bg-rose-50"
                title="ลบกรอบ PNG ที่อัปโหลด"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <input
              ref={overlayInputRef}
              type="file"
              accept="image/png,image/webp,image/svg+xml"
              onChange={handleUploadCustomOverlay}
              className="hidden"
            />
          </div>
        </div>

        {/* 3. Caption, Font & Date */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Type className="w-4 h-4 text-indigo-600" />
              3. ข้อความ ฟอนต์ & วันที่
            </label>
            <button
              type="button"
              onClick={onToggleShowDate}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                showDate
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-white text-slate-500 border-slate-200"
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {showDate ? "แสดงวันที่" : "ซ่อนวันที่"}
            </button>
          </div>

          <input
            type="text"
            maxLength={28}
            value={caption}
            onChange={(e) => onChangeCaption(e.target.value)}
            placeholder="พิมพ์ข้อความ เช่น STUDIO ARCHIVE"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
          />

          <div className="flex items-center gap-2 flex-wrap">
            {CAPTION_FONTS.map((font) => {
              const active = font.id === selectedFont.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => onSelectFont(font)}
                  style={{ fontFamily: font.cssVar }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  {font.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Stickers & Freehand Doodle Pen */}
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setDecorTab("stickers")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  decorTab === "stickers"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Smile className="w-3.5 h-3.5" />
                สติกเกอร์ ({stickers.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setDecorTab("draw");
                  setSelectedStickerId(null);
                  setIsPreviewExpanded(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  decorTab === "draw"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                ปากกาวาด ({doodleStrokes.length})
              </button>
            </div>

            {decorTab === "stickers" && stickers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onChangeStickers([]);
                  setSelectedStickerId(null);
                }}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                ล้างสติกเกอร์
              </button>
            )}

            {decorTab === "draw" && doodleStrokes.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeDoodleStrokes(doodleStrokes.slice(0, -1))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-700"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  ย้อนกลับ
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDoodleStrokes([])}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  ล้างเส้น
                </button>
              </div>
            )}
          </div>

          {decorTab === "stickers" ? (
            <>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {STICKER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => addSticker(preset)}
                    className="shrink-0 w-11 h-11 rounded-2xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-xl flex items-center justify-center transition active:scale-95 shadow-2xs"
                    title={`เพิ่มสติกเกอร์ ${preset.label}`}
                  >
                    {preset.svgDataUrl ? (
                      <img
                        src={preset.svgDataUrl}
                        alt={preset.label}
                        className="w-8 h-8 object-contain"
                      />
                    ) : (
                      preset.emoji
                    )}
                  </button>
                ))}
              </div>

              {selectedSticker && (
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80">
                  <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                    {selectedSticker.svgDataUrl ? (
                      <img
                        src={selectedSticker.svgDataUrl}
                        alt={selectedSticker.emoji}
                        className="w-5 h-5 object-contain"
                      />
                    ) : (
                      <span className="text-base">{selectedSticker.emoji}</span>
                    )}
                    ปรับแต่งสติกเกอร์ที่เลือก
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedSticker({
                          scale: clamp(selectedSticker.scale - 0.15, 0.5, 2.2),
                        })
                      }
                      className="p-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                      title="ย่อขนาด"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedSticker({
                          scale: clamp(selectedSticker.scale + 0.15, 0.5, 2.2),
                        })
                      }
                      className="p-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                      title="ขยายขนาด"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedSticker({
                          rotation: selectedSticker.rotation - 15,
                        })
                      }
                      className="p-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                      title="หมุนซ้าย"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedSticker({
                          rotation: selectedSticker.rotation + 15,
                        })
                      }
                      className="p-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                      title="หมุนขวา"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={removeSelectedSticker}
                      className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="ลบสติกเกอร์นี้"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500">สี:</span>
                {DOODLE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPenColor(c)}
                    className={`w-6 h-6 rounded-full border transition ${
                      penColor === c
                        ? "ring-2 ring-indigo-600 ring-offset-2 border-slate-400"
                        : "border-slate-300"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500">
                  ขนาด:
                </span>
                {DOODLE_WIDTHS.map((w) => (
                  <button
                    key={w.label}
                    type="button"
                    onClick={() => setPenWidth(w.value)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                      penWidth === w.value
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 5. Export Actions */}
        <div className="flex flex-col gap-3 pt-4 border-t border-slate-100">
          {videoError && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
              {videoError}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => handleDownload("png")}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-3.5 px-5 rounded-2xl shadow-md shadow-indigo-600/20 transition"
            >
              <Download className="w-4 h-4" />
              ดาวน์โหลด (.PNG)
            </button>

            <button
              type="button"
              onClick={() => handleDownload("jpeg")}
              className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3.5 px-4 rounded-2xl transition text-sm"
            >
              <Download className="w-4 h-4" />
              .JPG
            </button>

            <button
              type="button"
              onClick={handleCopyClipboard}
              className="flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-3.5 px-4 rounded-2xl transition text-sm"
              title="คัดลอกรูปลง Clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  คัดลอกแล้ว
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  คัดลอก
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={handlePrint4x6}
              className="flex items-center justify-center gap-1.5 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 font-bold py-2.5 px-3 rounded-xl transition text-xs"
              title="จัดวาง 2 แถบบนกระดาษ 4×6 นิ้วพร้อมเส้นตัด"
            >
              <Printer className="w-3.5 h-3.5" />
              Print 4×6&quot;
            </button>

            {hasMotionFrames && (
              <button
                type="button"
                onClick={handleExportVideo}
                disabled={isExportingVideo}
                className="flex items-center justify-center gap-1.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-bold py-2.5 px-3 rounded-xl transition text-xs disabled:opacity-50"
              >
                <Film className="w-3.5 h-3.5" />
                {isExportingVideo ? "กำลังเรนเดอร์..." : "โหลด Video"}
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 px-3 rounded-xl transition text-xs"
            >
              <Share2 className="w-3.5 h-3.5" />
              แชร์รูป
            </button>

            <button
              type="button"
              onClick={handleSaveHistory}
              className="flex items-center justify-center gap-1.5 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 font-bold py-2.5 px-3 rounded-xl transition text-xs"
            >
              {savedNotice ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  บันทึกแล้ว
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  เก็บเข้าคลัง
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetAll}
              className={`flex items-center justify-center gap-1.5 bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-700 hover:text-rose-700 font-bold py-2.5 px-3 rounded-xl transition text-xs ${
                hasMotionFrames ? "col-span-2 sm:col-span-4" : ""
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ถ่ายใหม่ทั้งหมด
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Export Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fcfdfd]/95 backdrop-blur-md border-t border-slate-200/80 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.08)]">
        <div className="max-w-lg mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleDownload("png")}
            className="flex-1 min-h-11 flex items-center justify-center gap-2 bg-indigo-600 active:scale-[0.98] text-white font-bold px-4 rounded-xl shadow-md shadow-indigo-600/20 text-sm transition"
          >
            <Download className="w-4 h-4" />
            ดาวน์โหลด (.PNG)
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-11 min-w-11 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 flex items-center justify-center active:scale-95 transition"
            title="แชร์รูป"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSaveHistory}
            className={`min-h-11 min-w-11 px-3 rounded-xl border flex items-center justify-center active:scale-95 transition ${
              savedNotice
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-700"
            }`}
            title="เก็บเข้าคลังภาพ"
          >
            {savedNotice ? (
              <Check className="w-4 h-4" />
            ) : (
              <BookmarkPlus className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
