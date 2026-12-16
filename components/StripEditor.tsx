"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  BookmarkPlus,
  Calendar,
  Camera,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Share2,
  Smile,
  Sparkles,
  Trash2,
  Type,
} from "lucide-react";
import {
  CAPTION_FONTS,
  CUSTOM_BG_SWATCHES,
  FILTERS,
  FRAMES,
  LAYOUTS,
  STICKER_PRESETS,
  type AspectRatioMode,
  type FilterOption,
  type FontOption,
  type FrameOption,
  type LayoutOption,
  type PlacedSticker,
} from "@/lib/photobooth/presets";
import {
  getLayoutGeometry,
  renderPhotoboothStrip,
  type CustomFrameOverride,
} from "@/lib/photobooth/renderer";

interface StripEditorProps {
  photos: string[];
  activeLayout: LayoutOption;
  aspectMode: AspectRatioMode;
  selectedFilter: FilterOption;
  selectedFrame: FrameOption;
  customBg: CustomFrameOverride | null;
  caption: string;
  selectedFont: FontOption;
  showDate: boolean;
  stickers: PlacedSticker[];
  onSelectLayout: (layout: LayoutOption) => void;
  onSelectFilter: (filter: FilterOption) => void;
  onSelectFrame: (frame: FrameOption) => void;
  onSelectCustomBg: (override: CustomFrameOverride | null) => void;
  onChangeCaption: (val: string) => void;
  onSelectFont: (font: FontOption) => void;
  onToggleShowDate: () => void;
  onChangeStickers: (stickers: PlacedSticker[]) => void;
  onRetakeSingleSlot: (slotIndex: number) => void;
  onSwapSlots: (a: number, b: number) => void;
  onResetAll: () => void;
  onSaveToHistory: (dataUrl: string) => void;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

let stickerSeq = 0;

function createPlacedSticker(emoji: string): PlacedSticker {
  stickerSeq += 1;
  const jitterX = ((stickerSeq * 37) % 17 - 8) * 0.01;
  const jitterY = ((stickerSeq * 53) % 17 - 8) * 0.01;
  const angle = ((stickerSeq * 29) % 21) - 10;
  return {
    id: `stk-${stickerSeq}-${Math.random().toString(36).slice(2, 6)}`,
    emoji,
    x: clamp(0.5 + jitterX, 0.12, 0.88),
    y: clamp(0.5 + jitterY, 0.12, 0.88),
    scale: 1,
    rotation: angle,
  };
}

export function StripEditor({
  photos,
  activeLayout,
  aspectMode,
  selectedFilter,
  selectedFrame,
  customBg,
  caption,
  selectedFont,
  showDate,
  stickers,
  onSelectLayout,
  onSelectFilter,
  onSelectFrame,
  onSelectCustomBg,
  onChangeCaption,
  onSelectFont,
  onToggleShowDate,
  onChangeStickers,
  onRetakeSingleSlot,
  onSwapSlots,
  onResetAll,
  onSaveToHistory,
}: StripEditorProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewBoxRef = useRef<HTMLDivElement | null>(null);

  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(
    null
  );
  const [previewWidth, setPreviewWidth] = useState<number>(260);
  const [copied, setCopied] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const geometry = useMemo(
    () => getLayoutGeometry(activeLayout.id, aspectMode),
    [activeLayout.id, aspectMode]
  );

  // Track exact rendered width of the preview container so DOM stickers match canvas export size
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
  }, [baseImage, activeLayout.id]);

  // Render base strip (without stickers; stickers are interactive DOM overlays during editing)
  useEffect(() => {
    if (photos.length < activeLayout.shotCount) return;
    let cancelled = false;

    const run = async () => {
      setIsRendering(true);
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      try {
        const url = await renderPhotoboothStrip(canvas, {
          photos: photos.slice(0, activeLayout.shotCount),
          layoutId: activeLayout.id,
          aspectMode,
          filter: selectedFilter,
          frame: selectedFrame,
          customOverride: customBg,
          caption,
          font: selectedFont,
          showDate,
          stickers: [],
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
    photos,
    activeLayout.id,
    activeLayout.shotCount,
    aspectMode,
    selectedFilter,
    selectedFrame,
    customBg,
    caption,
    selectedFont,
    showDate,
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
      frame: selectedFrame,
      customOverride: customBg,
      caption,
      font: selectedFont,
      showDate,
      stickers,
      mimeType,
      quality: 0.94,
    });
  };

  const handleDownload = async (format: "png" | "jpeg") => {
    const mime = format === "png" ? "image/png" : "image/jpeg";
    const dataUrl = await renderFinalWithStickers(mime);
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `atelierbooth-${activeLayout.id}-${Date.now()}.${format === "png" ? "png" : "jpg"}`;
    link.href = dataUrl;
    link.click();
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
      // Fallback to download if clipboard write is blocked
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
      // User cancelled or unsupported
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

  const addSticker = (emoji: string) => {
    const next = createPlacedSticker(emoji);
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

  const selectedSticker = stickers.find((s) => s.id === selectedStickerId);
  const maxPreviewWidthClass =
    activeLayout.id === "grid-2x2" || activeLayout.id === "polaroid"
      ? "max-w-[330px]"
      : "max-w-[260px]";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Interactive Print Preview */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center bg-[#fcfdfd] p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 shadow-lg shadow-slate-900/[0.04]">
        <div className="w-full flex items-center justify-between mb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Final Print Preview
          </span>
          <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            {isRendering ? "Updating..." : selectedFilter.name}
          </span>
        </div>

        <canvas ref={previewCanvasRef} className="hidden" />
        <canvas ref={exportCanvasRef} className="hidden" />

        {baseImage && (
          <div
            className="p-3 bg-slate-100/90 rounded-2xl border border-slate-200/70"
            onClick={() => setSelectedStickerId(null)}
          >
            <div
              ref={previewBoxRef}
              className={`relative select-none touch-none ${maxPreviewWidthClass} w-full rounded-xl overflow-hidden shadow-lg`}
            >
              <img
                src={baseImage}
                alt="Photobooth Result"
                draggable={false}
                className="w-full h-auto block"
              />

              {stickers.map((stk) => {
                const isSelected = stk.id === selectedStickerId;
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
                      setSelectedStickerId(stk.id);
                    }}
                    style={{
                      left: `${stk.x * 100}%`,
                      top: `${stk.y * 100}%`,
                      fontSize: `${pxSize}px`,
                      lineHeight: 1,
                      transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
                    }}
                    className={`absolute cursor-grab active:cursor-grabbing rounded-lg p-1 transition-shadow ${
                      isSelected
                        ? "ring-2 ring-indigo-500 bg-white/25 backdrop-blur-[1px]"
                        : "hover:ring-1 hover:ring-indigo-300"
                    }`}
                    title="ลากเพื่อย้ายตำแหน่งสติกเกอร์"
                  >
                    <span className="drop-shadow-md block">{stk.emoji}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {stickers.length > 0 && (
          <p className="text-[11px] text-slate-400 mt-3 text-center">
            ลากสติกเกอร์บนรูปเพื่อย้ายตำแหน่ง หรือแตะเพื่อปรับขนาดและหมุน
          </p>
        )}
      </div>

      {/* Right: Studio Controls */}
      <div className="lg:col-span-7 flex flex-col gap-6 bg-[#fcfdfd] p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 shadow-lg shadow-slate-900/[0.04]">
        {/* 0. Layout & Slot Management */}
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
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 bg-white"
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
                        ซ่อม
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
        </div>

        {/* 1. Filters */}
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            1. เลือกโทนสีและฟิลเตอร์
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
        </div>

        {/* 2. Frames + Custom BG Swatches */}
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
            <ImageIcon className="w-4 h-4 text-indigo-600" />
            2. เลือกรูปแบบกรอบรูป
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
            <div className="mt-3 flex flex-wrap items-center gap-2 bg-slate-50/80 px-3.5 py-2.5 rounded-xl border border-slate-200/70">
              <span className="text-[11px] font-bold text-slate-500 mr-1">
                สีพื้นกรอบ:
              </span>
              {CUSTOM_BG_SWATCHES.map((swatch) => {
                const active =
                  (customBg?.bg ?? selectedFrame.bg) === swatch.bg;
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

        {/* 4. Stickers */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Smile className="w-4 h-4 text-indigo-600" />
              4. สติกเกอร์ตกแต่ง
            </h2>
            {stickers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onChangeStickers([]);
                  setSelectedStickerId(null);
                }}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                ล้างสติกเกอร์ ({stickers.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {STICKER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => addSticker(preset.emoji)}
                className="shrink-0 w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-xl flex items-center justify-center transition active:scale-95"
                title={`เพิ่มสติกเกอร์ ${preset.label}`}
              >
                {preset.emoji}
              </button>
            ))}
          </div>

          {selectedSticker && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80">
              <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <span className="text-base">{selectedSticker.emoji}</span>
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
        </div>

        {/* 5. Export Actions */}
        <div className="flex flex-col gap-3 pt-4 border-t border-slate-100">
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-3 px-4 rounded-2xl transition text-xs"
            >
              <Share2 className="w-4 h-4" />
              แชร์รูป
            </button>

            <button
              type="button"
              onClick={handleSaveHistory}
              className="flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 font-bold py-3 px-4 rounded-2xl transition text-xs"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  บันทึกเข้าคลังแล้ว
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4" />
                  เก็บเข้าคลังภาพ
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetAll}
              className="flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-700 hover:text-rose-700 font-bold py-3 px-4 rounded-2xl transition text-xs"
            >
              <RotateCcw className="w-4 h-4" />
              ถ่ายใหม่ทั้งหมด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
