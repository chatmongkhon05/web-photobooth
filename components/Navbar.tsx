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
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-center shadow-md shadow-slate-900/20 ring-1 ring-white/20 shrink-0">
            {/* Classic Film Camera Logo */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              fill="none"
              className="w-5.5 h-5.5 sm:w-6 sm:h-6"
              aria-hidden="true"
            >
              {/* Top Film Rewind Dial & Shutter Button */}
              <rect x="6" y="6.5" width="4.5" height="2.5" rx="0.8" fill="#cbd5e1" />
              <rect x="13" y="6" width="6" height="3" rx="1" fill="#94a3b8" />
              <rect x="22.5" y="7" width="3" height="2" rx="0.8" fill="#fbbf24" />
              {/* Camera Body */}
              <rect
                x="4"
                y="9"
                width="24"
                height="16.5"
                rx="3.2"
                fill="#1e293b"
                stroke="#f8fafc"
                strokeWidth="1.6"
              />
              {/* Silver Top Plate Accent */}
              <path
                d="M4.8 12.8H27.2"
                stroke="#94a3b8"
                strokeWidth="1.2"
                opacity="0.7"
              />
              {/* Optical Viewfinder Window */}
              <rect x="7" y="10.4" width="4" height="2" rx="0.6" fill="#e2e8f0" />
              {/* Flash Indicator */}
              <circle cx="24" cy="11.4" r="1.1" fill="#fbbf24" />
              {/* Film Camera Lens */}
              <circle
                cx="16"
                cy="18.2"
                r="5"
                fill="#0f172a"
                stroke="#f8fafc"
                strokeWidth="1.6"
              />
              <circle
                cx="16"
                cy="18.2"
                r="2.4"
                fill="#6366f1"
                stroke="#c7d2fe"
                strokeWidth="0.9"
              />
              <circle cx="14.9" cy="17.1" r="0.8" fill="#ffffff" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="font-extrabold tracking-tight text-slate-900 text-base sm:text-lg leading-none truncate">
                Photo{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  booth
                </span>
              </span>
            </div>
            <span className="hidden xs:block sm:block text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400 mt-0.5">
              Film &amp; Self-Portrait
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
