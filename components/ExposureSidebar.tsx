"use client";

import React from "react";
import {
  ArrowUpDown,
  Camera,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  AspectRatioMode,
  FilterOption,
  LayoutOption,
} from "@/lib/photobooth/presets";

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
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onUploadChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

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
      ? "grid-cols-2"
      : "grid-cols-3 lg:grid-cols-1";

  return (
    <div className="lg:col-span-4 flex flex-col gap-5">
      <div className="bg-[#fcfdfd] rounded-3xl p-5 shadow-lg shadow-slate-900/[0.04] border border-slate-200/80">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Exposure Strip
          </span>
          <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            {filledCount} / {targetCount}{" "}
            {targetCount === 1 ? "Shot" : "Shots"}
          </span>
        </div>

        <div className={`grid ${gridColsClass} gap-3`}>
          {Array.from({ length: targetCount }, (_, slot) => {
            const photo = photos[slot];
            const isTargetRetake = retakeSlot === slot;
            const nextSlot = (slot + 1) % targetCount;
            const canSwap = targetCount > 1 && Boolean(photo && photos[nextSlot]);

            return (
              <div
                key={slot}
                className={`group rounded-2xl bg-slate-100/70 border overflow-hidden flex items-center justify-center relative transition ${
                  isTargetRetake
                    ? "border-amber-400 ring-2 ring-amber-300/60"
                    : "border-dashed border-slate-200"
                } ${
                  targetCount === 4
                    ? aspectMode === "portrait"
                      ? "aspect-[3/4]"
                      : "aspect-[4/3]"
                    : targetCount === 1
                    ? aspectMode === "portrait"
                      ? "aspect-[3/4] max-h-72 mx-auto w-full max-w-[210px]"
                      : "aspect-[4/3] max-h-56 mx-auto w-full"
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
                  <div className="flex flex-col items-center text-slate-400">
                    <span className="text-xs font-bold">
                      SHOT 0{slot + 1}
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

      <div className="bg-[#fcfdfd] rounded-3xl p-5 shadow-lg shadow-slate-900/[0.04] border border-slate-200/80 flex flex-col gap-3">
        <button
          type="button"
          onClick={onStartCapture}
          disabled={isCapturing || !hasCamera}
          className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-4 px-6 rounded-2xl shadow-md shadow-indigo-600/20 transition disabled:opacity-40"
        >
          <Camera className="w-5 h-5" />
          <span>
            {isCapturing
              ? "กำลังถ่ายต่อเนื่อง..."
              : retakeSlot !== null
              ? `ถ่ายซ่อมช่องที่ ${retakeSlot + 1}`
              : filledCount > 0 && filledCount < targetCount
              ? `ถ่ายต่อให้ครบ ${targetCount} ช็อต`
              : `เริ่มถ่าย ${targetCount} ช็อต`}
          </span>
          {!isCapturing && hasCamera && (
            <kbd className="hidden sm:inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/20 text-white/90">
              Space
            </kbd>
          )}
        </button>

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
    </div>
  );
}
