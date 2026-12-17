export type AspectRatioMode = "portrait" | "landscape";
export type LayoutId = "strip-3" | "strip-4" | "grid-2x2" | "polaroid";
export type PatternStyle =
  | "plain"
  | "gingham"
  | "filmstrip"
  | "starlight"
  | "polka"
  | "checker";

export interface PixelFilterParams {
  brightness: number; // 1 = normal
  contrast: number; // 1 = normal
  saturate: number; // 1 = normal
  sepia: number; // 0..1
  grayscale: number; // 0..1
  hueRotate: number; // degrees
}

export interface FilterOption {
  id: string;
  name: string;
  value: string;
  preview: string;
  pixel: PixelFilterParams;
}

export interface LayoutOption {
  id: LayoutId;
  name: string;
  tag: string;
  shotCount: 1 | 3 | 4;
  description: string;
}

export interface FrameOption {
  id: string;
  name: string;
  tag: string;
  bg: string;
  pattern: PatternStyle;
  patternColor: string;
  text: string;
  accent: string;
  swatchClass: string;
  allowCustomBg?: boolean;
}

export interface FontOption {
  id: string;
  name: string;
  cssVar: string;
  canvasFont: string;
  uppercase: boolean;
}

export interface StickerPreset {
  id: string;
  label: string;
  emoji: string;
}

export interface PlacedSticker {
  id: string;
  emoji: string;
  /** Normalized horizontal center (0..1) relative to strip width */
  x: number;
  /** Normalized vertical center (0..1) relative to strip height */
  y: number;
  /** Scale multiplier (default 1) */
  scale: number;
  /** Rotation in degrees */
  rotation: number;
}

export interface ImageAdjustments {
  /** Multiplier (0.7 .. 1.3, default 1) */
  brightness: number;
  /** Multiplier (0.7 .. 1.35, default 1) */
  contrast: number;
  /** Color temperature (-30 .. +30, default 0) */
  warmth: number;
  /** Film grain intensity (0 .. 35, default 0) */
  grain: number;
}

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 1,
  contrast: 1,
  warmth: 0,
  grain: 0,
};

export interface SlotCropOffset {
  /** Normalized pan offset (-1 .. +1) */
  x: number;
  /** Normalized pan offset (-1 .. +1) */
  y: number;
}

export interface DoodleStroke {
  id: string;
  color: string;
  /** Normalized width relative to a 600px canvas (e.g. 4..14) */
  width: number;
  points: Array<{ x: number; y: number }>;
}

export type OverlayId =
  | "none"
  | "magazine"
  | "washi-tape"
  | "y2k-hud"
  | "coquette";

export interface OverlayPreset {
  id: OverlayId;
  name: string;
  tag: string;
}

export const OVERLAY_PRESETS: OverlayPreset[] = [
  { id: "none", name: "No Overlay", tag: "Clean" },
  { id: "magazine", name: "Editorial Mag", tag: "Issue" },
  { id: "washi-tape", name: "Washi Tape", tag: "Scrapbook" },
  { id: "y2k-hud", name: "Camcorder HUD", tag: "REC" },
  { id: "coquette", name: "Coquette Frame", tag: "Ribbon" },
];

export const DOODLE_COLORS = [
  "#1e293b",
  "#ffffff",
  "#4f46e5",
  "#ec4899",
  "#f59e0b",
  "#10b981",
];

export const DOODLE_WIDTHS = [
  { label: "S", value: 4 },
  { label: "M", value: 8 },
  { label: "L", value: 14 },
];

export const LAYOUTS: LayoutOption[] = [
  {
    id: "strip-3",
    name: "3-Shot Strip",
    tag: "Classic",
    shotCount: 3,
    description: "สตริป 3 ช่องคลาสสิก",
  },
  {
    id: "strip-4",
    name: "4-Cut Strip",
    tag: "Life4Cut",
    shotCount: 4,
    description: "สตริป 4 ช่องสไตล์เกาหลี",
  },
  {
    id: "grid-2x2",
    name: "2×2 Collage",
    tag: "Grid",
    shotCount: 4,
    description: "การ์ดตาราง 4 ช่อง",
  },
  {
    id: "polaroid",
    name: "Polaroid",
    tag: "Single",
    shotCount: 1,
    description: "ภาพเดี่ยวกรอบโพลารอยด์",
  },
];

export const FILTERS: FilterOption[] = [
  {
    id: "natural",
    name: "Natural",
    value: "none",
    preview: "from-slate-200 to-slate-400",
    pixel: {
      brightness: 1,
      contrast: 1,
      saturate: 1,
      sepia: 0,
      grayscale: 0,
      hueRotate: 0,
    },
  },
  {
    id: "soft-film",
    name: "Soft Film",
    value: "contrast(105%) brightness(106%) saturate(112%) sepia(12%)",
    preview: "from-amber-100 to-orange-300",
    pixel: {
      brightness: 1.06,
      contrast: 1.05,
      saturate: 1.12,
      sepia: 0.12,
      grayscale: 0,
      hueRotate: 0,
    },
  },
  {
    id: "noir-bw",
    name: "Noir B&W",
    value: "grayscale(100%) contrast(125%) brightness(102%)",
    preview: "from-zinc-500 to-zinc-950",
    pixel: {
      brightness: 1.02,
      contrast: 1.25,
      saturate: 1,
      sepia: 0,
      grayscale: 1,
      hueRotate: 0,
    },
  },
  {
    id: "retro-90s",
    name: "Retro 90s",
    value: "sepia(45%) contrast(96%) brightness(104%) saturate(90%)",
    preview: "from-yellow-200 to-amber-600",
    pixel: {
      brightness: 1.04,
      contrast: 0.96,
      saturate: 0.9,
      sepia: 0.45,
      grayscale: 0,
      hueRotate: 0,
    },
  },
  {
    id: "cool-tone",
    name: "Cool Tone",
    value: "contrast(108%) brightness(105%) saturate(95%) hue-rotate(195deg)",
    preview: "from-sky-200 to-indigo-500",
    pixel: {
      brightness: 1.05,
      contrast: 1.08,
      saturate: 0.95,
      sepia: 0,
      grayscale: 0,
      hueRotate: 195,
    },
  },
  {
    id: "rosy-glow",
    name: "Rosy Glow",
    value: "brightness(108%) contrast(102%) saturate(120%) sepia(15%)",
    preview: "from-rose-200 to-pink-400",
    pixel: {
      brightness: 1.08,
      contrast: 1.02,
      saturate: 1.2,
      sepia: 0.15,
      grayscale: 0,
      hueRotate: 0,
    },
  },
];

export const FRAMES: FrameOption[] = [
  {
    id: "pure-white",
    name: "Pure White",
    tag: "Minimal",
    bg: "#ffffff",
    pattern: "plain",
    patternColor: "transparent",
    text: "#0f172a",
    accent: "#4f46e5",
    swatchClass: "bg-white border-slate-200",
    allowCustomBg: true,
  },
  {
    id: "starlight-indigo",
    name: "Starlight Indigo",
    tag: "Signature",
    bg: "#eef2ff",
    pattern: "starlight",
    patternColor: "rgba(79, 70, 229, 0.16)",
    text: "#1e1b4b",
    accent: "#4f46e5",
    swatchClass:
      "bg-indigo-100 bg-[radial-gradient(#4f46e5_1.2px,transparent_1.2px)] [background-size:8px_8px]",
  },
  {
    id: "picnic-gingham",
    name: "Sky Gingham",
    tag: "Pattern",
    bg: "#f0f9ff",
    pattern: "gingham",
    patternColor: "rgba(14, 165, 233, 0.14)",
    text: "#0c4a6e",
    accent: "#0284c7",
    swatchClass:
      "bg-sky-50 bg-[linear-gradient(45deg,rgba(2,132,199,0.18)_25%,transparent_25%,transparent_75%,rgba(2,132,199,0.18)_75%),linear-gradient(-45deg,rgba(2,132,199,0.18)_25%,transparent_25%,transparent_75%,rgba(2,132,199,0.18)_75%)] [background-size:10px_10px]",
  },
  {
    id: "cinema-film",
    name: "Cinema Film",
    tag: "Retro Strip",
    bg: "#111827",
    pattern: "filmstrip",
    patternColor: "rgba(255, 255, 255, 0.14)",
    text: "#f9fafb",
    accent: "#818cf8",
    swatchClass: "bg-slate-900 border-x-4 border-dashed border-slate-400",
  },
  {
    id: "berry-polka",
    name: "Berry Polka",
    tag: "Cute",
    bg: "#fdf2f8",
    pattern: "polka",
    patternColor: "rgba(236, 72, 153, 0.18)",
    text: "#831843",
    accent: "#db2777",
    swatchClass:
      "bg-pink-50 bg-[radial-gradient(#ec4899_1.5px,transparent_1.5px)] [background-size:9px_9px]",
  },
  {
    id: "y2k-checker",
    name: "Mint Checker",
    tag: "Y2K",
    bg: "#ecfdf5",
    pattern: "checker",
    patternColor: "rgba(16, 185, 129, 0.14)",
    text: "#064e3b",
    accent: "#059669",
    swatchClass:
      "bg-emerald-50 bg-[linear-gradient(45deg,rgba(16,185,129,0.22)_25%,transparent_25%),linear-gradient(-45deg,rgba(16,185,129,0.22)_25%,transparent_25%)] [background-size:10px_10px]",
  },
];

export const CUSTOM_BG_SWATCHES = [
  { label: "White", bg: "#ffffff", text: "#0f172a", accent: "#4f46e5" },
  { label: "Cream", bg: "#fefce8", text: "#422006", accent: "#ca8a04" },
  { label: "Blush", bg: "#fff1f2", text: "#881337", accent: "#e11d48" },
  { label: "Lavender", bg: "#f5f3ff", text: "#3b0764", accent: "#7c3aed" },
  { label: "Matcha", bg: "#f0fdf4", text: "#14532d", accent: "#16a34a" },
  { label: "Charcoal", bg: "#18181b", text: "#fafafa", accent: "#a5b4fc" },
];

export const CAPTION_FONTS: FontOption[] = [
  {
    id: "modern",
    name: "Modern",
    cssVar: "var(--font-geist-sans)",
    canvasFont: "sans-serif",
    uppercase: true,
  },
  {
    id: "mono",
    name: "Archive Mono",
    cssVar: "var(--font-geist-mono)",
    canvasFont: "monospace",
    uppercase: true,
  },
  {
    id: "editorial",
    name: "Editorial",
    cssVar: "var(--font-playfair)",
    canvasFont: "Georgia, serif",
    uppercase: false,
  },
  {
    id: "handwritten",
    name: "Handwritten",
    cssVar: "var(--font-caveat)",
    canvasFont: "cursive",
    uppercase: false,
  },
];

export const STICKER_PRESETS: StickerPreset[] = [
  { id: "sparkles", label: "Sparkles", emoji: "✨" },
  { id: "heart", label: "Heart", emoji: "💖" },
  { id: "ribbon", label: "Ribbon", emoji: "🎀" },
  { id: "star", label: "Star", emoji: "⭐" },
  { id: "cherry", label: "Cherry", emoji: "🍒" },
  { id: "butterfly", label: "Butterfly", emoji: "🦋" },
  { id: "film", label: "Film", emoji: "🎞️" },
  { id: "camera", label: "Camera", emoji: "📸" },
  { id: "flower", label: "Flower", emoji: "🌸" },
  { id: "clover", label: "Clover", emoji: "🍀" },
  { id: "crown", label: "Crown", emoji: "👑" },
  { id: "kiss", label: "Kiss", emoji: "💋" },
];
