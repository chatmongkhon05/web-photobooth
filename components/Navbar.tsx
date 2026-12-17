"use client";

import React from "react";
import { History, Sun, Volume2, VolumeX } from "lucide-react";
import type { AspectRatioMode, LayoutOption } from "@/lib/photobooth/presets";

interface NavbarProps {
  aspectMode: AspectRatioMode;
  activeLayout: LayoutOption;
  soundEnabled: boolean;
  onToggleSound: () => void;
  fillLight: boolean;
  onToggleFillLight: () => void;
  historyCount: number;
  onOpenHistory: () => void;
}

export function Navbar({
  aspectMode,
  activeLayout,
  soundEnabled,
  onToggleSound,
  fillLight,
  onToggleFillLight,
  historyCount,
  onOpenHistory,
}: NavbarProps) {
  return (
    <nav className="sticky top-0 z-30 w-full bg-[#f4f6fb]/85 backdrop-blur-md border-b border-slate-200/60">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/15 shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 sm:w-5 sm:h-5 animate-[spin_14s_linear_infinite]"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m12 2 3 6-5 1" />
              <path d="m22 12-6 3-1-5" />
              <path d="m12 22-3-6 5-1" />
              <path d="m2 12 6-3 1 5" />
            </svg>
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-sky-300 rounded-full border-2 border-indigo-600 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="font-extrabold tracking-tight text-slate-800 text-base sm:text-lg leading-none truncate">
                Atelier
                <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">
                  Booth
                </span>
              </span>
            </div>
            <span className="hidden xs:block sm:block text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Digital Photo Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleFillLight}
            className={`inline-flex items-center justify-center gap-1.5 min-h-9 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              fillLight
                ? "bg-amber-100 text-amber-800 border-amber-300 shadow-sm"
                : "bg-white/80 text-slate-600 border-slate-200/80 hover:bg-white"
            }`}
            title="เปิด/ปิด ไฟเสริมรอบหน้าจอสำหรับถ่ายในที่มืด"
          >
            <Sun className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ring Light</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`min-h-9 min-w-9 flex items-center justify-center p-2 rounded-full border transition ${
              soundEnabled
                ? "bg-white/80 text-slate-700 border-slate-200/80 hover:bg-white"
                : "bg-slate-100 text-slate-400 border-slate-200/80"
            }`}
            title={soundEnabled ? "ปิดเสียงชัตเตอร์" : "เปิดเสียงชัตเตอร์"}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="relative inline-flex items-center justify-center gap-1.5 min-h-9 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-white/80 text-slate-700 border border-slate-200/80 hover:bg-white transition"
            title="ดูรูปที่บันทึกไว้ในเซสชันนี้"
          >
            <History className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">คลังภาพ</span>
            {historyCount > 0 && (
              <span className="min-w-4 h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {historyCount}
              </span>
            )}
          </button>

          <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-white/75 border border-slate-200/70 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {activeLayout.name} ·{" "}
            {aspectMode === "portrait" ? "3:4" : "4:3"}
          </span>
        </div>
      </div>
    </nav>
  );
}
