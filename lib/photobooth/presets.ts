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
  /** Optional crisp vector SVG data URI so sticker looks identical across OS and exported PNG */
  svgDataUrl?: string;
}

export interface PlacedSticker {
  id: string;
  emoji: string;
  svgDataUrl?: string;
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

function svgUri(svgBody: string): string {
  const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">${svgBody}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(full)}`;
}

export const CARTOON_STICKER_PRESETS: StickerPreset[] = [
  {
    id: "nori-bunny",
    label: "Nori Bunny",
    emoji: "🐰",
    svgDataUrl: svgUri(`
      <ellipse cx="34" cy="24" rx="9" ry="20" fill="#fff5f7" stroke="#334155" stroke-width="3.2"/>
      <ellipse cx="34" cy="25" rx="4.5" ry="12" fill="#fda4af"/>
      <ellipse cx="62" cy="24" rx="9" ry="20" fill="#fff5f7" stroke="#334155" stroke-width="3.2"/>
      <ellipse cx="62" cy="25" rx="4.5" ry="12" fill="#fda4af"/>
      <ellipse cx="48" cy="58" rx="28" ry="24" fill="#ffffff" stroke="#334155" stroke-width="3.2"/>
      <circle cx="38" cy="56" r="3.4" fill="#1e293b"/>
      <circle cx="58" cy="56" r="3.4" fill="#1e293b"/>
      <ellipse cx="31" cy="63" rx="5" ry="3" fill="#fda4af" opacity="0.8"/>
      <ellipse cx="65" cy="63" rx="5" ry="3" fill="#fda4af" opacity="0.8"/>
      <path d="M44 62 Q48 66 52 62" fill="none" stroke="#334155" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="48,57 45,60 51,60" fill="#fb7185"/>
    `),
  },
  {
    id: "mochi-bear",
    label: "Mochi Bear",
    emoji: "🐻",
    svgDataUrl: svgUri(`
      <circle cx="24" cy="34" r="11" fill="#fde68a" stroke="#334155" stroke-width="3.2"/>
      <circle cx="24" cy="34" r="5" fill="#fbbf24"/>
      <circle cx="72" cy="34" r="11" fill="#fde68a" stroke="#334155" stroke-width="3.2"/>
      <circle cx="72" cy="34" r="5" fill="#fbbf24"/>
      <ellipse cx="48" cy="56" rx="29" ry="25" fill="#fef3c7" stroke="#334155" stroke-width="3.2"/>
      <ellipse cx="48" cy="62" rx="11" ry="8" fill="#ffffff"/>
      <circle cx="37" cy="52" r="3.4" fill="#1e293b"/>
      <circle cx="59" cy="52" r="3.4" fill="#1e293b"/>
      <ellipse cx="29" cy="60" rx="4.8" ry="2.8" fill="#fb7185" opacity="0.65"/>
      <ellipse cx="67" cy="60" rx="4.8" ry="2.8" fill="#fb7185" opacity="0.65"/>
      <ellipse cx="48" cy="59" rx="4" ry="2.8" fill="#334155"/>
      <path d="M44 64 Q48 67 52 64" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>
    `),
  },
  {
    id: "pip-kitty",
    label: "Pip Kitty",
    emoji: "🐱",
    svgDataUrl: svgUri(`
      <polygon points="22,42 26,18 44,32" fill="#e0e7ff" stroke="#334155" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="74,42 70,18 52,32" fill="#e0e7ff" stroke="#334155" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="48" cy="57" rx="28" ry="24" fill="#ffffff" stroke="#334155" stroke-width="3.2"/>
      <circle cx="37" cy="55" r="3.3" fill="#1e293b"/>
      <circle cx="59" cy="55" r="3.3" fill="#1e293b"/>
      <ellipse cx="30" cy="62" rx="4.5" ry="2.8" fill="#f472b6" opacity="0.65"/>
      <ellipse cx="66" cy="62" rx="4.5" ry="2.8" fill="#f472b6" opacity="0.65"/>
      <path d="M43 62 Q46 65 48 62 Q50 65 53 62" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="14" y1="56" x2="25" y2="58" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="14" y1="63" x2="25" y2="62" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="82" y1="56" x2="71" y2="58" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="82" y1="63" x2="71" y2="62" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>
    `),
  },
  {
    id: "cloud-happy",
    label: "Happy Cloud",
    emoji: "☁️",
    svgDataUrl: svgUri(`
      <path d="M26 68 H70 A14 14 0 0 0 72 40 A18 18 0 0 0 38 32 A16 16 0 0 0 22 44 A12 12 0 0 0 26 68 Z" fill="#e0f2fe" stroke="#334155" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="40" cy="52" r="2.8" fill="#1e293b"/>
      <circle cx="56" cy="52" r="2.8" fill="#1e293b"/>
      <ellipse cx="34" cy="57" rx="3.8" ry="2.2" fill="#fda4af"/>
      <ellipse cx="62" cy="57" rx="3.8" ry="2.2" fill="#fda4af"/>
      <path d="M44 56 Q48 60 52 56" fill="none" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/>
    `),
  },
  {
    id: "kawaii-bow",
    label: "Cute Bow",
    emoji: "🎀",
    svgDataUrl: svgUri(`
      <path d="M48 46 C34 26 14 26 16 48 C18 68 36 62 48 50 Z" fill="#f472b6" stroke="#831843" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M48 46 C62 26 82 26 80 48 C78 68 60 62 48 50 Z" fill="#f472b6" stroke="#831843" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M43 53 L30 76 L41 72 Z" fill="#ec4899" stroke="#831843" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M53 53 L66 76 L55 72 Z" fill="#ec4899" stroke="#831843" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="48" cy="48" r="9" fill="#fbcfe8" stroke="#831843" stroke-width="3.2"/>
    `),
  },
  {
    id: "star-wink",
    label: "Wink Star",
    emoji: "⭐",
    svgDataUrl: svgUri(`
      <polygon points="48,12 58,34 82,37 64,54 69,78 48,66 27,78 32,54 14,37 38,34" fill="#fde047" stroke="#854d0e" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="40" cy="47" r="2.8" fill="#422006"/>
      <path d="M52 47 Q56 44 60 47" fill="none" stroke="#422006" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M44 54 Q48 58 52 54" fill="none" stroke="#422006" stroke-width="2.5" stroke-linecap="round"/>
    `),
  },
  {
    id: "heart-puffy",
    label: "Puffy Heart",
    emoji: "💖",
    svgDataUrl: svgUri(`
      <path d="M48 80 C48 80 14 58 14 34 C14 21 25 14 36 16 C43 17 47 22 48 26 C49 22 53 17 60 16 C71 14 82 21 82 34 C82 58 48 80 48 80 Z" fill="#fb7185" stroke="#881337" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="32" cy="30" rx="6" ry="3.5" transform="rotate(-30 32 30)" fill="#ffffff" opacity="0.8"/>
      <circle cx="67" cy="24" r="3" fill="#fde047"/>
    `),
  },
  {
    id: "retro-cam",
    label: "Mini Camera",
    emoji: "📸",
    svgDataUrl: svgUri(`
      <rect x="14" y="28" width="68" height="48" rx="14" fill="#a5b4fc" stroke="#312e81" stroke-width="3.2"/>
      <rect x="28" y="20" width="24" height="10" rx="4" fill="#c7d2fe" stroke="#312e81" stroke-width="3"/>
      <circle cx="48" cy="52" r="16" fill="#ffffff" stroke="#312e81" stroke-width="3.2"/>
      <circle cx="48" cy="52" r="9" fill="#6366f1"/>
      <circle cx="44" cy="48" r="3" fill="#ffffff"/>
      <circle cx="70" cy="38" r="4" fill="#fde047"/>
    `),
  },
  {
    id: "badge-cutie",
    label: "Cutie Tag",
    emoji: "💬",
    svgDataUrl: svgUri(`
      <rect x="8" y="24" width="80" height="42" rx="21" fill="#fdf2f8" stroke="#db2777" stroke-width="3.2"/>
      <polygon points="28,64 22,78 40,65" fill="#fdf2f8" stroke="#db2777" stroke-width="3" stroke-linejoin="round"/>
      <text x="48" y="51" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="18" fill="#be185d">CUTIE!</text>
    `),
  },
  {
    id: "badge-besties",
    label: "Besties",
    emoji: "✨",
    svgDataUrl: svgUri(`
      <rect x="8" y="26" width="80" height="40" rx="14" fill="#eef2ff" stroke="#4f46e5" stroke-width="3.2"/>
      <text x="48" y="52" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="16" fill="#3730a3">BESTIES♥</text>
    `),
  },
  {
    id: "kawaii-crown",
    label: "Crown",
    emoji: "👑",
    svgDataUrl: svgUri(`
      <polygon points="16,68 14,32 34,48 48,22 62,48 82,32 80,68" fill="#facc15" stroke="#854d0e" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="14" cy="29" r="4" fill="#f472b6" stroke="#854d0e" stroke-width="2.2"/>
      <circle cx="48" cy="19" r="4.5" fill="#38bdf8" stroke="#854d0e" stroke-width="2.2"/>
      <circle cx="82" cy="29" r="4" fill="#f472b6" stroke="#854d0e" stroke-width="2.2"/>
    `),
  },
  {
    id: "kawaii-strawberry",
    label: "Strawberry",
    emoji: "🍓",
    svgDataUrl: svgUri(`
      <path d="M48 82 C26 76 18 50 24 34 C30 22 66 22 72 34 C78 50 70 76 48 82 Z" fill="#fb7185" stroke="#881337" stroke-width="3.2"/>
      <path d="M32 28 Q48 16 64 28 Q54 34 48 26 Q42 34 32 28 Z" fill="#4ade80" stroke="#166534" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="38" cy="46" r="2.2" fill="#fef08a"/>
      <circle cx="58" cy="46" r="2.2" fill="#fef08a"/>
      <circle cx="48" cy="56" r="2.2" fill="#fef08a"/>
      <circle cx="38" cy="64" r="2.2" fill="#fef08a"/>
      <circle cx="58" cy="64" r="2.2" fill="#fef08a"/>
    `),
  },
];

export const STICKER_PRESETS: StickerPreset[] = [
  ...CARTOON_STICKER_PRESETS,
  { id: "sparkles", label: "Sparkles", emoji: "✨" },
  { id: "heart", label: "Heart", emoji: "💖" },
  { id: "ribbon", label: "Ribbon", emoji: "🎀" },
  { id: "star", label: "Star", emoji: "⭐" },
  { id: "cherry", label: "Cherry", emoji: "🍒" },
  { id: "butterfly", label: "Butterfly", emoji: "🦋" },
  { id: "flower", label: "Flower", emoji: "🌸" },
  { id: "clover", label: "Clover", emoji: "🍀" },
];
