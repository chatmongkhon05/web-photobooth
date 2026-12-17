"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import type { LayoutId } from "@/lib/photobooth/presets";

export type MascotMood = "idle" | "countdown" | "capturing" | "retake" | "editor";

interface BunnyMascotProps {
  mood: MascotMood;
  className?: string;
}

export function BunnyMascot({ mood, className = "w-14 h-14" }: BunnyMascotProps) {
  const isExcited = mood === "countdown" || mood === "capturing";
  const isEditing = mood === "editor";

  return (
    <svg
      viewBox="0 0 110 110"
      className={`${className} shrink-0 drop-shadow-sm`}
      aria-hidden="true"
    >
      {/* Left & Right Bunny Ears */}
      <g className={isExcited ? "animate-[bounce_0.8s_ease-in-out_infinite]" : ""}>
        <ellipse
          cx="39"
          cy="26"
          rx="10"
          ry="22"
          transform="rotate(-10 39 26)"
          fill="#ffffff"
          stroke="#334155"
          strokeWidth="3.2"
        />
        <ellipse
          cx="39.5"
          cy="27"
          rx="5"
          ry="14"
          transform="rotate(-10 39.5 27)"
          fill="#fda4af"
        />
        <ellipse
          cx="71"
          cy="26"
          rx="10"
          ry="22"
          transform="rotate(10 71 26)"
          fill="#ffffff"
          stroke="#334155"
          strokeWidth="3.2"
        />
        <ellipse
          cx="70.5"
          cy="27"
          rx="5"
          ry="14"
          transform="rotate(10 70.5 27)"
          fill="#fda4af"
        />
      </g>

      {/* Head */}
      <ellipse
        cx="55"
        cy="63"
        rx="33"
        ry="28"
        fill="#ffffff"
        stroke="#334155"
        strokeWidth="3.2"
      />

      {/* Little Ribbon on Ear */}
      <path
        d="M72 20 C67 14 60 17 64 23 C60 28 67 31 72 25 C77 31 84 28 80 23 C84 17 77 14 72 20 Z"
        fill="#f472b6"
        stroke="#831843"
        strokeWidth="2.2"
      />
      <circle cx="72" cy="22.5" r="2.6" fill="#fbcfe8" stroke="#831843" strokeWidth="1.8" />

      {/* Eyes */}
      {isEditing ? (
        <>
          <path
            d="M39 60 Q43 55 47 60"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M63 60 Q67 55 71 60"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="43" cy="60" r="3.8" fill="#1e293b" />
          <circle cx="41.8" cy="58.6" r="1.2" fill="#ffffff" />
          <circle cx="67" cy="60" r="3.8" fill="#1e293b" />
          <circle cx="65.8" cy="58.6" r="1.2" fill="#ffffff" />
        </>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="34" cy="67" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.8" />
      <ellipse cx="76" cy="67" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.8" />

      {/* Nose & Mouth */}
      <polygon points="55,63 51.5,66.5 58.5,66.5" fill="#fb7185" />
      {isExcited ? (
        <ellipse
          cx="55"
          cy="72"
          rx="4"
          ry="4.8"
          fill="#fb7185"
          stroke="#334155"
          strokeWidth="2.2"
        />
      ) : (
        <path
          d="M50 69 Q52.5 73 55 69 Q57.5 73 60 69"
          fill="none"
          stroke="#334155"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {/* Mini Pastel Camera Held by Bunny */}
      <g transform="translate(36, 76)">
        <rect
          x="0"
          y="4"
          width="38"
          height="24"
          rx="8"
          fill="#a5b4fc"
          stroke="#312e81"
          strokeWidth="2.6"
        />
        <rect
          x="8"
          y="0"
          width="12"
          height="6"
          rx="2.5"
          fill="#c7d2fe"
          stroke="#312e81"
          strokeWidth="2.2"
        />
        <circle
          cx="19"
          cy="16"
          r="7.5"
          fill="#ffffff"
          stroke="#312e81"
          strokeWidth="2.4"
        />
        <circle cx="19" cy="16" r="4.2" fill="#4f46e5" />
        <circle cx="17.5" cy="14.5" r="1.4" fill="#ffffff" />
        <circle
          cx="31"
          cy="10"
          r="2.4"
          fill={mood === "capturing" ? "#fef08a" : "#fde047"}
        />
      </g>

      {/* Floating Sparkle */}
      <path
        d="M16 32 L18 37 L23 39 L18 41 L16 46 L14 41 L9 39 L14 37 Z"
        fill="#facc15"
      />
      <path
        d="M94 42 L95.5 46 L99.5 47.5 L95.5 49 L94 53 L92.5 49 L88.5 47.5 L92.5 46 Z"
        fill="#38bdf8"
      />
    </svg>
  );
}

export function KittyBadge({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={`${className} shrink-0`} aria-hidden="true">
      <polygon
        points="16,36 20,14 36,27"
        fill="#fef3c7"
        stroke="#334155"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <polygon
        points="64,36 60,14 44,27"
        fill="#fef3c7"
        stroke="#334155"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse
        cx="40"
        cy="48"
        rx="24"
        ry="21"
        fill="#ffffff"
        stroke="#334155"
        strokeWidth="3"
      />
      <circle cx="31" cy="46" r="2.8" fill="#1e293b" />
      <circle cx="49" cy="46" r="2.8" fill="#1e293b" />
      <ellipse cx="25" cy="52" rx="4" ry="2.4" fill="#fda4af" />
      <ellipse cx="55" cy="52" rx="4" ry="2.4" fill="#fda4af" />
      <path
        d="M36 52 Q38 55 40 52 Q42 55 44 52"
        fill="none"
        stroke="#334155"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LayoutMiniDiagram({
  layoutId,
  active,
}: {
  layoutId: LayoutId;
  active: boolean;
}) {
  const stroke = active ? "#ffffff" : "#64748b";
  const fill = active ? "rgba(255,255,255,0.28)" : "rgba(148,163,184,0.25)";

  if (layoutId === "polaroid") {
    return (
      <svg viewBox="0 0 18 22" className="w-3.5 h-4 shrink-0" aria-hidden="true">
        <rect x="1.5" y="1.5" width="15" height="19" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="11" height="11" rx="1" fill={fill} stroke={stroke} strokeWidth="1" />
      </svg>
    );
  }
  if (layoutId === "grid-2x2") {
    return (
      <svg viewBox="0 0 18 22" className="w-3.5 h-4 shrink-0" aria-hidden="true">
        <rect x="1.5" y="1.5" width="15" height="19" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="5" height="6" rx="0.8" fill={fill} />
        <rect x="9.5" y="3.5" width="5" height="6" rx="0.8" fill={fill} />
        <rect x="3.5" y="10.5" width="5" height="6" rx="0.8" fill={fill} />
        <rect x="9.5" y="10.5" width="5" height="6" rx="0.8" fill={fill} />
      </svg>
    );
  }
  if (layoutId === "strip-4") {
    return (
      <svg viewBox="0 0 16 22" className="w-3.5 h-4 shrink-0" aria-hidden="true">
        <rect x="2" y="1.5" width="12" height="19" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
        <rect x="4" y="3" width="8" height="3" rx="0.6" fill={fill} />
        <rect x="4" y="6.8" width="8" height="3" rx="0.6" fill={fill} />
        <rect x="4" y="10.6" width="8" height="3" rx="0.6" fill={fill} />
        <rect x="4" y="14.4" width="8" height="3" rx="0.6" fill={fill} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 22" className="w-3.5 h-4 shrink-0" aria-hidden="true">
      <rect x="2" y="1.5" width="12" height="19" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
      <rect x="4" y="3.5" width="8" height="4" rx="0.7" fill={fill} />
      <rect x="4" y="8.5" width="8" height="4" rx="0.7" fill={fill} />
      <rect x="4" y="13.5" width="8" height="4" rx="0.7" fill={fill} />
    </svg>
  );
}

export function StudioWelcomeIllustration({
  className = "w-36 h-28",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 220 150" className={className} aria-hidden="true">
      {/* Decorative Polaroid Cards Behind */}
      <g transform="translate(18, 22) rotate(-12)">
        <rect width="58" height="72" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />
        <rect x="6" y="7" width="46" height="44" rx="5" fill="#e0e7ff" />
        <circle cx="29" cy="29" r="11" fill="#f472b6" opacity="0.75" />
      </g>
      <g transform="translate(144, 20) rotate(12)">
        <rect width="58" height="72" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />
        <rect x="6" y="7" width="46" height="44" rx="5" fill="#fef3c7" />
        <polygon points="29,16 33,25 43,26 35,33 37,42 29,37 21,42 23,33 15,26 25,25" fill="#facc15" />
      </g>

      {/* Center Bunny & Bear Posing */}
      <g transform="translate(68, 26)">
        <ellipse cx="26" cy="20" rx="8" ry="18" transform="rotate(-10 26 20)" fill="#ffffff" stroke="#334155" strokeWidth="2.8" />
        <ellipse cx="26" cy="21" rx="4" ry="11" transform="rotate(-10 26 21)" fill="#fda4af" />
        <ellipse cx="56" cy="20" rx="8" ry="18" transform="rotate(10 56 20)" fill="#ffffff" stroke="#334155" strokeWidth="2.8" />
        <ellipse cx="56" cy="21" rx="4" ry="11" transform="rotate(10 56 21)" fill="#fda4af" />
        <path d="M12 108 C12 78 70 78 70 108 Z" fill="#818cf8" stroke="#312e81" strokeWidth="3" />
        <ellipse cx="41" cy="56" rx="28" ry="24" fill="#ffffff" stroke="#334155" strokeWidth="3" />
        <circle cx="31" cy="54" r="3" fill="#1e293b" />
        <circle cx="51" cy="54" r="3" fill="#1e293b" />
        <ellipse cx="23" cy="60" rx="4.5" ry="2.6" fill="#fda4af" />
        <ellipse cx="59" cy="60" rx="4.5" ry="2.6" fill="#fda4af" />
        <path d="M36 62 Q41 67 46 62" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Floating Sparkles */}
      <path d="M108 12 L111 19 L118 22 L111 25 L108 32 L105 25 L98 22 L105 19 Z" fill="#facc15" />
      <circle cx="50" cy="18" r="4" fill="#f472b6" />
      <circle cx="174" cy="112" r="4.5" fill="#38bdf8" />
    </svg>
  );
}

interface StudioHeroBannerProps {
  viewMode: "camera" | "editor";
  mood: MascotMood;
  countdown: number | null;
  shotCount: number;
  filledCount: number;
  retakeSlot: number | null;
}

export function StudioHeroBanner({
  viewMode,
  mood,
  countdown,
  shotCount,
  filledCount,
  retakeSlot,
}: StudioHeroBannerProps) {
  let bubbleTitle = "พร้อมแชะรูปสวยๆ กันหรือยัง!";
  let bubbleSubtitle = `เลือก Layout ${shotCount} ช็อต แล้วโพสท่าตามใจชอบเลย`;

  if (countdown !== null) {
    bubbleTitle = `เตรียมยิ้มมม... ${countdown}!`;
    bubbleSubtitle = "มองกล้องไว้ เดี๋ยวน้องโนริจะลั่นชัตเตอร์ให้แล้วนะ";
  } else if (mood === "capturing") {
    bubbleTitle = "แชะ! กำลังเก็บโมเมนต์สุดคิวท์~";
    bubbleSubtitle = "ขยับท่าเล็กน้อยเพื่อให้ Live Motion มีชีวิตชีวาขึ้นได้นะ";
  } else if (retakeSlot !== null) {
    bubbleTitle = `โหมดถ่ายซ่อม ช่องที่ 0${retakeSlot + 1}`;
    bubbleSubtitle = "โพสท่าใหม่ได้เลย กดปุ่มถ่ายซ่อมเมื่อพร้อม!";
  } else if (viewMode === "editor") {
    bubbleTitle = "ตกแต่งสตริปให้ปังสุดๆ ✨";
    bubbleSubtitle =
      "ลากตัวการ์ตูนแปะบนรูป วาดปากกา ปรับโทนสี หรือโหลดเป็น Video ก็ได้!";
  } else if (filledCount > 0 && filledCount < shotCount) {
    bubbleTitle = `ถ่ายไปแล้ว ${filledCount} จาก ${shotCount} ช็อต!`;
    bubbleSubtitle = "กดปุ่มถ่ายต่อ หรือจิ้มเลือกรูปเพื่อถ่ายซ่อมเฉพาะช่องได้";
  }

  const activeStep = viewMode === "camera" ? 1 : 2;

  return (
    <div className="mb-4 sm:mb-6 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-indigo-50/90 via-white/95 to-pink-50/90 border border-indigo-100/90 shadow-md shadow-indigo-950/[0.04] px-3.5 py-2.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
        <div className="relative">
          <BunnyMascot
            mood={mood}
            className="w-12 h-12 sm:w-14 sm:h-14 animate-float-gentle"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 text-[10px] font-extrabold uppercase tracking-wide shrink-0">
              <Sparkles className="w-2.5 h-2.5" />
              Nori Studio
            </span>
            <p className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
              {bubbleTitle}
            </p>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
            {bubbleSubtitle}
          </p>
        </div>
      </div>

      {/* Step Pills (Desktop / Tablet) */}
      <div className="hidden md:flex items-center gap-1.5 shrink-0 bg-white/80 p-1.5 rounded-full border border-slate-200/70">
        <span
          className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
            activeStep === 1
              ? "bg-indigo-600 text-white shadow-xs"
              : "text-emerald-700 bg-emerald-50"
          }`}
        >
          1. ถ่ายช็อต
        </span>
        <span className="text-slate-300 text-xs">→</span>
        <span
          className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
            activeStep === 2
              ? "bg-gradient-to-r from-indigo-600 to-pink-500 text-white shadow-xs"
              : "text-slate-400"
          }`}
        >
          2. แต่งการ์ตูน &amp; โหลด
        </span>
      </div>
    </div>
  );
}
