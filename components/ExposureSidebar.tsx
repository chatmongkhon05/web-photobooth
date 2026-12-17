"use client";

import React from "react";
import {
  ArrowUpDown,
  Camera,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  AspectRatioMode,
  FilterOption,
  LayoutOption,
} from "@/lib/photobooth/presets";
import { KittyBadge } from "@/components/StudioMascots";

interface ExposureSidebarProps {
  activeLayout: LayoutOption;
  aspectMode: AspectRatioMode;
  photos: string[];
  selectedFilter: FilterOption;
  isCapturing: boolean;
  hasCamera: boolean;
  retakeSlot: number | null;
  onStartCapture: () => void;
  onSwitchCamera: () => void;
  onTriggerUpload: () => void;
  onRetakeSlot: (slotIndex: number) => void;
  onSwapSlots: (indexA: number, indexB: number) => void;
  onClearAll: () => void;
  onFinishToEditor: () => void;
  onLoadDemoPhotos: () => void;
  isLoadingDemo: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onUploadChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const SLOT_POSE_HINTS = ["SMILE!", "WINK ;)", "PEACE ✌", "HEART ♡"];

export function ExposureSidebar({
  activeLayout,
  aspectMode,
  photos,
  selectedFilter,
  isCapturing,
  hasCamera,
  retakeSlot,
  onStartCapture,
  onSwitchCamera,
  onTriggerUpload,
  onRetakeSlot,
  onSwapSlots,
  onClearAll,
  onFinishToEditor,
  onLoadDemoPhotos,
  isLoadingDemo,
  fileInputRef,
  onUploadChange,
}: ExposureSidebarProps) {
  const targetCount = activeLayout.shotCount;
  const filledCount = Math.min(photos.length, targetCount);
  const allFilled = filledCount >= targetCount;

  const gridColsClass =
    targetCount === 1
      ? "grid-cols-1"
      : targetCount === 4
      ? "grid-cols-4 lg:grid-cols-2"
      : "grid-cols-3 lg:grid-cols-1";

  const primaryCtaLabel = isCapturing
    ? "กำลังถ่าย..."
    : retakeSlot !== null
    ? `ถ่ายซ่อมช่อง ${retakeSlot + 1}`
    : filledCount > 0 && filledCount < targetCount
    ? `ถ่ายต่อ (${filledCount}/${targetCount})`
    : `เริ่มถ่าย ${targetCount} ช็อต`;

  return (
    <div className="lg:col-span-4 flex flex-col gap-4 lg:gap-5">
      <div className="bg-white/95 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xl shadow-indigo-950/[0.05] border border-indigo-100/90">
        <div className="flex items-center justify-between mb-2.5 sm:mb-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <KittyBadge className="w-6 h-6" />
            Exposure Strip
          </span>
          <div className="flex items-center gap-2">
            {photos.length > 0 && !isCapturing && (
              <button
                type="button"
                onClick={onClearAll}
                className="lg:hidden inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:text-rose-600"
              >
                <Trash2 className="w-3 h-3" />
                ล้าง
              </button>
            )}
            <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              {filledCount} / {targetCount}{" "}
              {targetCount === 1 ? "Shot" : "Shots"}
            </span>
          </div>
        </div>

        <div className={`grid ${gridColsClass} gap-2 sm:gap-3`}>
          {Array.from({ length: targetCount }, (_, slot) => {
            const photo = photos[slot];
            const isTargetRetake = retakeSlot === slot;
            const nextSlot = (slot + 1) % targetCount;
            const canSwap = targetCount > 1 && Boolean(photo && photos[nextSlot]);

            return (
              <div
                key={slot}
                className={`group rounded-xl sm:rounded-2xl border overflow-hidden flex items-center justify-center relative transition ${
                  photo
                    ? "bg-slate-100 border-slate-200 shadow-xs"
                    : "bg-gradient-to-br from-indigo-50/70 via-white to-pink-50/60 border-dashed border-indigo-200/80"
                } ${
                  isTargetRetake
                    ? "border-amber-400 ring-2 ring-amber-300/60"
                    : ""
                } ${
                  targetCount === 4
                    ? aspectMode === "portrait"
                      ? "aspect-[3/4]"
                      : "aspect-[4/3]"
                    : targetCount === 1
                    ? aspectMode === "portrait"
                      ? "aspect-[3/4] max-h-48 lg:max-h-72 mx-auto w-full max-w-[150px] lg:max-w-[210px]"
                      : "aspect-[4/3] max-h-40 lg:max-h-56 mx-auto w-full max-w-[240px] lg:max-w-none"
                    : aspectMode === "portrait"
                    ? "aspect-[3/4] lg:h-32 lg:w-24 lg:mx-auto"
                    : "aspect-[4/3] lg:h-28 lg:aspect-auto"
                }`}
              >
                {photo ? (
                  <>
                    <img
                      src={photo}
                      alt={`Shot ${slot + 1}`}
                      style={{ filter: selectedFilter.value }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/50 text-white text-[9px] font-bold">
                      0{slot + 1}
                    </span>

                    {!isCapturing && (
                      <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onRetakeSlot(slot)}
                          className="p-1.5 rounded-lg bg-slate-900/75 hover:bg-indigo-600 text-white shadow transition"
                          title={`ถ่ายซ่อมช่อง 0${slot + 1}`}
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                        {canSwap && (
                          <button
                            type="button"
                            onClick={() => onSwapSlots(slot, nextSlot)}
                            className="p-1.5 rounded-lg bg-slate-900/75 hover:bg-indigo-600 text-white shadow transition"
                            title={`สลับช่อง 0${slot + 1} กับ 0${nextSlot + 1}`}
                          >
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center text-center px-1">
                    <span className="text-[11px] font-extrabold text-indigo-400">
                      0{slot + 1}
                    </span>
                    <span className="text-[10px] font-bold tracking-wide text-slate-400 mt-0.5">
                      {SLOT_POSE_HINTS[slot % SLOT_POSE_HINTS.length]}
                    </span>
                    {isTargetRetake && (
                      <span className="text-[10px] text-amber-600 font-semibold mt-0.5">
                        กำลังถ่ายซ่อม
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop Action Card */}
      <div className="hidden lg:flex bg-white/95 rounded-3xl p-5 shadow-xl shadow-indigo-950/[0.05] border border-indigo-100/90 flex-col gap-3">
        <button
          type="button"
          onClick={onStartCapture}
          disabled={isCapturing || !hasCamera}
          className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_5px_0_#3730a3] active:translate-y-0.5 active:shadow-[0_2px_0_#3730a3] transition disabled:opacity-45 disabled:shadow-none"
        >
          <Camera className="w-5 h-5" />
          <span>{primaryCtaLabel}</span>
          {!isCapturing && hasCamera && (
            <kbd className="hidden sm:inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/20 text-white/90">
              Space
            </kbd>
          )}
        </button>

        {!hasCamera && (
          <button
            type="button"
            onClick={onLoadDemoPhotos}
            disabled={isLoadingDemo}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold py-3 px-5 rounded-2xl shadow-[0_4px_0_#be185d] active:translate-y-0.5 active:shadow-[0_2px_0_#be185d] transition text-xs disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {isLoadingDemo
              ? "กำลังเตรียมรูปการ์ตูน..."
              : "ลองเล่นด้วยรูปการ์ตูนตัวอย่าง"}
          </button>
        )}

        {allFilled && !isCapturing && (
          <button
            type="button"
            onClick={onFinishToEditor}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-5 rounded-2xl shadow-sm transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            ไปหน้าแต่งกรอบ & สติกเกอร์
          </button>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onSwitchCamera}
            disabled={isCapturing || !hasCamera}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition disabled:opacity-40"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            สลับกล้อง
          </button>

          <button
            type="button"
            onClick={onTriggerUpload}
            disabled={isCapturing}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition disabled:opacity-40"
          >
            <Upload className="w-3.5 h-3.5" />
            อัปโหลดรูป
          </button>
        </div>

        {photos.length > 0 && !isCapturing && (
          <button
            type="button"
            onClick={onClearAll}
            className="flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-slate-400 hover:text-rose-600 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            ล้างรูปทั้งหมดเพื่อถ่ายใหม่
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={onUploadChange}
          className="hidden"
        />
      </div>

      {/* Mobile Sticky Bottom Shutter Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fcfdfd]/95 backdrop-blur-md border-t border-slate-200/80 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.08)]">
        <div className="max-w-lg mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onSwitchCamera}
            disabled={isCapturing || !hasCamera}
            className="min-h-11 min-w-11 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 flex items-center justify-center gap-1.5 text-xs font-semibold active:scale-95 transition disabled:opacity-40 shrink-0"
            title="สลับกล้องหน้า/หลัง"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden xs:inline">สลับ</span>
          </button>

          {allFilled && !isCapturing && retakeSlot === null ? (
            <button
              type="button"
              onClick={onFinishToEditor}
              className="flex-1 min-h-11 flex items-center justify-center gap-2 bg-emerald-600 active:scale-[0.98] text-white font-bold px-4 rounded-xl shadow-md shadow-emerald-600/20 text-sm transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              แต่งกรอบ & สติกเกอร์
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartCapture}
              disabled={isCapturing || !hasCamera}
              className="flex-1 min-h-11 flex items-center justify-center gap-2 bg-indigo-600 active:scale-[0.98] text-white font-bold px-4 rounded-xl shadow-md shadow-indigo-600/20 text-sm transition disabled:opacity-40"
            >
              <Camera className="w-4 h-4" />
              <span>{primaryCtaLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onTriggerUpload}
            disabled={isCapturing}
            className="min-h-11 min-w-11 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 flex items-center justify-center gap-1.5 text-xs font-semibold active:scale-95 transition disabled:opacity-40 shrink-0"
            title="อัปโหลดรูปจากเครื่อง"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden xs:inline">อัปโหลด</span>
          </button>
        </div>
      </div>
    </div>
  );
}
