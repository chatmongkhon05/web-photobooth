"use client";

import React from "react";
import {
  FlipHorizontal,
  Grid,
  LayoutGrid,
  Smartphone,
  Sparkles,
  Timer,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import {
  FILTERS,
  LAYOUTS,
  type AspectRatioMode,
  type FilterOption,
  type LayoutOption,
} from "@/lib/photobooth/presets";
import {
  LayoutMiniDiagram,
  StudioWelcomeIllustration,
} from "@/components/StudioMascots";

interface CameraViewfinderProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  hasCamera: boolean;
  facingMode: "user" | "environment";
  isCapturing: boolean;
  countdown: number | null;
  aspectMode: AspectRatioMode;
  onToggleAspectMode: () => void;
  activeLayout: LayoutOption;
  onSelectLayout: (layout: LayoutOption) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  isMirrored: boolean;
  onToggleMirror: () => void;
  zoom: 1 | 1.25 | 1.5;
  onCycleZoom: () => void;
  timerSeconds: 3 | 5 | 10;
  onCycleTimer: () => void;
  selectedFilter: FilterOption;
  onSelectFilter: (filter: FilterOption) => void;
  retakeSlot: number | null;
  onCancelRetake: () => void;
  onTriggerUpload: () => void;
  onLoadDemoPhotos: () => void;
  isLoadingDemo: boolean;
  fillLight: boolean;
}

export function CameraViewfinder({
  videoRef,
  hasCamera,
  facingMode,
  isCapturing,
  countdown,
  aspectMode,
  onToggleAspectMode,
  activeLayout,
  onSelectLayout,
  showGrid,
  onToggleGrid,
  isMirrored,
  onToggleMirror,
  zoom,
  onCycleZoom,
  timerSeconds,
  onCycleTimer,
  selectedFilter,
  onSelectFilter,
  retakeSlot,
  onCancelRetake,
  onTriggerUpload,
  onLoadDemoPhotos,
  isLoadingDemo,
  fillLight,
}: CameraViewfinderProps) {
  return (
    <div className="lg:col-span-8 flex flex-col">
      <div
        className={`rounded-2xl sm:rounded-[2rem] overflow-hidden border transition-all duration-300 ${
          fillLight
            ? "bg-amber-50/95 border-amber-200 shadow-[0_0_60px_rgba(253,230,138,0.85)]"
            : "bg-white/95 border-indigo-100/90 shadow-xl shadow-indigo-950/[0.06]"
        }`}
      >
        {/* Playful Kiosk Awning Accent Bar */}
        <div className="h-2.5 w-full booth-awning opacity-85" />

        <div className="p-3 sm:p-5">
        {/* Layout Selector */}
        <div className="flex items-center gap-1.5 sm:gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-slate-100 overflow-x-auto no-scrollbar">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 pr-1">
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Layout</span>
          </span>
          {LAYOUTS.map((layout) => {
            const active = layout.id === activeLayout.id;
            return (
              <button
                key={layout.id}
                type="button"
                disabled={isCapturing}
                onClick={() => onSelectLayout(layout)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-600 shadow-sm"
                    : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-indigo-50/50 hover:border-indigo-300"
                } disabled:opacity-50`}
              >
                <LayoutMiniDiagram layoutId={layout.id} active={active} />
                <span>{layout.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/70 text-slate-500"
                  }`}
                >
                  {layout.shotCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Status & Camera Controls */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 pb-2.5 sm:pb-3.5 px-0.5 sm:px-1">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 whitespace-nowrap">
            <span
              className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${
                isCapturing
                  ? "bg-rose-500 animate-ping"
                  : hasCamera
                  ? "bg-emerald-500"
                  : "bg-amber-400"
              }`}
            />
            <span className="text-[11px] sm:text-xs font-bold tracking-wider text-slate-500 uppercase">
              {isCapturing
                ? "Recording"
                : retakeSlot !== null
                ? `Retake • 0${retakeSlot + 1}`
                : facingMode === "environment"
                ? "กล้องหลัง"
                : "กล้องหน้า"}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar min-w-0 py-0.5">
            <button
              type="button"
              onClick={onToggleAspectMode}
              disabled={isCapturing}
              className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition disabled:opacity-40"
              title="สลับสัดส่วนแนวตั้ง / แนวนอน"
            >
              <Smartphone
                className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                  aspectMode === "landscape" ? "rotate-90" : ""
                }`}
              />
              {aspectMode === "portrait" ? "แนวตั้ง" : "แนวนอน"}
            </button>

            <button
              type="button"
              onClick={onToggleGrid}
              className={`shrink-0 p-1.5 sm:p-2 rounded-lg text-xs font-semibold transition ${
                showGrid
                  ? "bg-indigo-100/80 text-indigo-700"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
              title="เปิด/ปิด เส้นตาราง 9 ช่อง"
            >
              <Grid className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMirror}
              className={`shrink-0 p-1.5 sm:p-2 rounded-lg text-xs font-semibold transition ${
                isMirrored
                  ? "bg-indigo-100/80 text-indigo-700"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
              title="กลับด้านซ้าย-ขวา"
            >
              <FlipHorizontal className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onCycleZoom}
              disabled={isCapturing || !hasCamera}
              className={`shrink-0 whitespace-nowrap min-w-[54px] sm:min-w-[60px] inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold tabular-nums transition ${
                zoom > 1
                  ? "bg-indigo-100/80 text-indigo-700"
                  : "bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600"
              } disabled:opacity-40`}
              title="ซูมดิจิทัล (1x / 1.25x / 1.5x)"
            >
              <ZoomIn className="w-3.5 h-3.5 shrink-0" />
              {zoom}×
            </button>

            <button
              type="button"
              onClick={onCycleTimer}
              disabled={isCapturing}
              className="shrink-0 whitespace-nowrap min-w-[46px] sm:min-w-[52px] inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold tabular-nums bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 transition disabled:opacity-40"
              title="เปลี่ยนเวลานับถอยหลัง (3s / 5s / 10s)"
            >
              <Timer className="w-3.5 h-3.5 shrink-0" />
              {timerSeconds}s
            </button>
          </div>
        </div>

        {/* Retake Banner */}
        {retakeSlot !== null && (
          <div className="mb-3 flex items-center justify-between gap-3 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
            <span>
              โหมดถ่ายซ่อม: ภาพใหม่จะถูกบันทึกแทนที่{" "}
              <strong>SHOT 0{retakeSlot + 1}</strong>
            </span>
            <button
              type="button"
              onClick={onCancelRetake}
              disabled={isCapturing}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/80 hover:bg-white text-amber-900 border border-amber-200 transition disabled:opacity-40"
            >
              <X className="w-3 h-3" />
              ยกเลิก
            </button>
          </div>
        )}

        {/* Viewfinder Box */}
        <div className="flex justify-center">
          <div
            className={`relative bg-slate-900 rounded-2xl overflow-hidden transition-all duration-300 ${
              aspectMode === "portrait"
                ? "w-full max-w-[260px] sm:max-w-[360px] aspect-[3/4]"
                : "w-full max-h-[42dvh] sm:max-h-none aspect-[4/3]"
            } ${fillLight ? "ring-6 sm:ring-8 ring-amber-100" : ""}`}
          >
            <div
              className="w-full h-full transition-transform duration-200"
              style={{ transform: `scale(${zoom})` }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ filter: selectedFilter.value }}
                className={`w-full h-full object-cover transition-all duration-300 ${
                  isMirrored ? "-scale-x-100" : ""
                } ${!hasCamera ? "hidden" : ""}`}
              />
            </div>

            {showGrid && hasCamera && (
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                <div className="border-r border-b border-white/20" />
                <div className="border-r border-b border-white/20" />
                <div className="border-b border-white/20" />
                <div className="border-r border-b border-white/20" />
                <div className="border-r border-b border-white/20" />
                <div className="border-b border-white/20" />
                <div className="border-r border-white/20" />
                <div className="border-r border-white/20" />
                <div />
              </div>
            )}

            <div className="pointer-events-none absolute inset-4">
              <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-white/70 rounded-tl" />
              <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-white/70 rounded-tr" />
              <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-white/70 rounded-bl" />
              <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-white/70 rounded-br" />
            </div>

            {hasCamera && (
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                <span className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-medium border border-white/10">
                  Filter: {selectedFilter.name}
                </span>
                {zoom > 1 && (
                  <span className="px-2.5 py-1 rounded-full bg-indigo-600/80 backdrop-blur-md text-white text-[11px] font-semibold">
                    {zoom}×
                  </span>
                )}
              </div>
            )}

            {!hasCamera && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 sm:p-6 bg-gradient-to-br from-indigo-50 via-white to-pink-50 text-slate-800">
                <StudioWelcomeIllustration className="w-28 h-22 sm:w-36 sm:h-28 animate-float-gentle mb-1" />
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold mb-1.5">
                  ยังไม่ได้เปิดกล้อง หรือไม่มีกล้องบนเครื่องนี้
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-800">
                  อัปโหลดรูป หรือลองเล่นโหมดการ์ตูนได้เลย!
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  เลือกภาพจากเครื่อง 1–{activeLayout.shotCount} รูป หรือกดลองแต่งกรอบด้วยรูปการ์ตูนตัวอย่างได้ทันที
                </p>

                <div className="mt-3.5 flex flex-col gap-2 w-full max-w-[235px]">
                  <button
                    type="button"
                    onClick={onTriggerUpload}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-[0_4px_0_#3730a3] active:translate-y-0.5 active:shadow-[0_2px_0_#3730a3] transition"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    อัปโหลดรูปภาพ (1–{activeLayout.shotCount} รูป)
                  </button>

                  <button
                    type="button"
                    onClick={onLoadDemoPhotos}
                    disabled={isLoadingDemo}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 text-xs font-bold transition disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {isLoadingDemo
                      ? "กำลังเตรียมรูปการ์ตูน..."
                      : "ลองเล่นด้วยรูปการ์ตูนตัวอย่าง"}
                  </button>
                </div>
              </div>
            )}

            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 backdrop-blur-[2px]">
                <span className="text-7xl sm:text-8xl font-black text-white drop-shadow-2xl animate-ping">
                  {countdown}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Live Filter Bar */}
        <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {FILTERS.map((filter) => {
              const active = selectedFilter.id === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => onSelectFilter(filter)}
                  className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-slate-100/70 text-slate-600 border-slate-200/70 hover:bg-white hover:border-indigo-300"
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full bg-gradient-to-tr ${filter.preview} border border-white/50`}
                  />
                  {filter.name}
                </button>
              );
            })}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
