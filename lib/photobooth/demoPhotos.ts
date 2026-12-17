import type { AspectRatioMode } from "./presets";

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEMO_SHOT_SVGS = [
  // Shot 1: Nori Bunny waving on soft lavender studio backdrop
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e0e7ff"/>
        <stop offset="100%" stop-color="#fce7f3"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg1)"/>
    <circle cx="110" cy="140" r="55" fill="#ffffff" opacity="0.45"/>
    <circle cx="500" cy="640" r="75" fill="#c7d2fe" opacity="0.4"/>
    <path d="M90 260 L98 278 L116 286 L98 294 L90 312 L82 294 L64 286 L82 278 Z" fill="#facc15"/>
    <path d="M510 170 L516 184 L530 190 L516 196 L510 210 L504 196 L490 190 L504 184 Z" fill="#f472b6"/>
    <!-- Body -->
    <path d="M165 800 C165 595 435 595 435 800 Z" fill="#a5b4fc" stroke="#312e81" stroke-width="10"/>
    <path d="M240 645 Q300 695 360 645" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>
    <!-- Waving Paw -->
    <g transform="translate(135, 510) rotate(-18)">
      <ellipse cx="0" cy="0" rx="34" ry="48" fill="#ffffff" stroke="#334155" stroke-width="9"/>
      <ellipse cx="0" cy="6" rx="16" ry="20" fill="#fda4af" opacity="0.7"/>
    </g>
    <!-- Ears -->
    <ellipse cx="235" cy="195" rx="44" ry="110" transform="rotate(-12 235 195)" fill="#ffffff" stroke="#334155" stroke-width="10"/>
    <ellipse cx="238" cy="202" rx="22" ry="70" transform="rotate(-12 238 202)" fill="#fda4af"/>
    <ellipse cx="365" cy="195" rx="44" ry="110" transform="rotate(12 365 195)" fill="#ffffff" stroke="#334155" stroke-width="10"/>
    <ellipse cx="362" cy="202" rx="22" ry="70" transform="rotate(12 362 202)" fill="#fda4af"/>
    <!-- Head -->
    <ellipse cx="300" cy="405" rx="155" ry="132" fill="#ffffff" stroke="#334155" stroke-width="10"/>
    <!-- Eyes & Blush -->
    <circle cx="242" cy="395" r="16" fill="#1e293b"/>
    <circle cx="237" cy="389" r="5" fill="#ffffff"/>
    <circle cx="358" cy="395" r="16" fill="#1e293b"/>
    <circle cx="353" cy="389" r="5" fill="#ffffff"/>
    <ellipse cx="204" cy="428" rx="24" ry="13" fill="#fda4af" opacity="0.85"/>
    <ellipse cx="396" cy="428" rx="24" ry="13" fill="#fda4af" opacity="0.85"/>
    <polygon points="300,414 287,428 313,428" fill="#fb7185"/>
    <path d="M276 440 Q288 456 300 440 Q312 456 324 440" fill="none" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
    <!-- Cute Bow -->
    <path d="M372 155 C348 128 316 142 336 170 C316 196 348 210 372 182 C396 210 428 196 408 170 C428 142 396 128 372 155 Z" fill="#f472b6" stroke="#831843" stroke-width="7"/>
    <circle cx="372" cy="170" r="11" fill="#fbcfe8" stroke="#831843" stroke-width="6"/>
  </svg>`,

  // Shot 2: Mochi Bear winking & peace pose on sunny sky backdrop
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fef3c7"/>
        <stop offset="100%" stop-color="#e0f2fe"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg2)"/>
    <circle cx="485" cy="145" r="52" fill="#fde047" opacity="0.65"/>
    <circle cx="115" cy="640" r="65" fill="#bae6fd" opacity="0.6"/>
    <!-- Bear Ears -->
    <circle cx="178" cy="245" r="52" fill="#fde68a" stroke="#451a03" stroke-width="10"/>
    <circle cx="178" cy="245" r="24" fill="#f59e0b" opacity="0.55"/>
    <circle cx="422" cy="245" r="52" fill="#fde68a" stroke="#451a03" stroke-width="10"/>
    <circle cx="422" cy="245" r="24" fill="#f59e0b" opacity="0.55"/>
    <!-- Body -->
    <path d="M165 800 C165 595 435 595 435 800 Z" fill="#fb7185" stroke="#881337" stroke-width="10"/>
    <rect x="262" y="640" width="76" height="54" rx="16" fill="#fff1f2"/>
    <!-- Head -->
    <ellipse cx="300" cy="395" rx="158" ry="138" fill="#fef3c7" stroke="#451a03" stroke-width="10"/>
    <ellipse cx="300" cy="434" rx="64" ry="44" fill="#ffffff"/>
    <!-- Wink & Smile -->
    <circle cx="240" cy="378" r="15" fill="#1e293b"/>
    <circle cx="235" cy="372" r="5" fill="#ffffff"/>
    <path d="M338 380 Q360 360 382 380" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="198" cy="414" rx="24" ry="13" fill="#fb7185" opacity="0.6"/>
    <ellipse cx="402" cy="414" rx="24" ry="13" fill="#fb7185" opacity="0.6"/>
    <ellipse cx="300" cy="418" rx="18" ry="12" fill="#451a03"/>
    <path d="M278 442 Q300 462 322 442" fill="none" stroke="#451a03" stroke-width="8" stroke-linecap="round"/>
    <!-- Peace Sign Paw -->
    <g transform="translate(465, 515) rotate(12)">
      <ellipse cx="0" cy="20" rx="34" ry="38" fill="#fef3c7" stroke="#451a03" stroke-width="9"/>
      <rect x="-24" y="-44" width="18" height="48" rx="9" transform="rotate(-14 -15 -20)" fill="#fef3c7" stroke="#451a03" stroke-width="8"/>
      <rect x="6" y="-46" width="18" height="48" rx="9" transform="rotate(14 15 -20)" fill="#fef3c7" stroke="#451a03" stroke-width="8"/>
    </g>
    <text x="120" y="180" font-family="sans-serif" font-weight="900" font-size="40" fill="#f43f5e">V!</text>
  </svg>`,

  // Shot 3: Pip Kitty holding a puffy pink heart on mint-cream backdrop
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#d1fae5"/>
        <stop offset="100%" stop-color="#fce7f3"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg3)"/>
    <circle cx="130" cy="180" r="46" fill="#ffffff" opacity="0.5"/>
    <circle cx="480" cy="210" r="34" fill="#fbcfe8" opacity="0.6"/>
    <!-- Kitty Ears -->
    <polygon points="155,320 175,165 275,260" fill="#fde68a" stroke="#334155" stroke-width="10" stroke-linejoin="round"/>
    <polygon points="445,320 425,165 325,260" fill="#fde68a" stroke="#334155" stroke-width="10" stroke-linejoin="round"/>
    <!-- Body -->
    <path d="M165 800 C165 595 435 595 435 800 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="10"/>
    <!-- Head -->
    <ellipse cx="300" cy="395" rx="154" ry="130" fill="#ffffff" stroke="#334155" stroke-width="10"/>
    <circle cx="242" cy="388" r="15" fill="#1e293b"/>
    <circle cx="237" cy="382" r="5" fill="#ffffff"/>
    <circle cx="358" cy="388" r="15" fill="#1e293b"/>
    <circle cx="353" cy="382" r="5" fill="#ffffff"/>
    <ellipse cx="198" cy="420" rx="23" ry="13" fill="#f472b6" opacity="0.65"/>
    <ellipse cx="402" cy="420" rx="23" ry="13" fill="#f472b6" opacity="0.65"/>
    <path d="M276 426 Q288 442 300 426 Q312 442 324 426" fill="none" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
    <!-- Whiskers -->
    <line x1="95" y1="385" x2="152" y2="395" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
    <line x1="95" y1="422" x2="152" y2="420" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
    <line x1="505" y1="385" x2="448" y2="395" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
    <line x1="505" y1="422" x2="448" y2="420" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
    <!-- Puffy Heart Held in Front -->
    <path d="M300 715 C300 715 190 645 190 570 C190 528 225 505 260 512 C282 516 294 532 300 546 C306 532 318 516 340 512 C375 505 410 528 410 570 C410 645 300 715 300 715 Z" fill="#fb7185" stroke="#881337" stroke-width="9" stroke-linejoin="round"/>
    <ellipse cx="245" cy="555" rx="18" ry="10" transform="rotate(-30 245 555)" fill="#ffffff" opacity="0.75"/>
  </svg>`,

  // Shot 4: Bunny & Kitty Besties celebration pose on twilight pastel backdrop
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ede9fe"/>
        <stop offset="100%" stop-color="#ffe4e6"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg4)"/>
    <!-- Confetti -->
    <circle cx="110" cy="140" r="14" fill="#f472b6"/>
    <circle cx="490" cy="150" r="14" fill="#38bdf8"/>
    <rect x="280" y="90" width="22" height="22" rx="6" transform="rotate(25 291 101)" fill="#facc15"/>
    <rect x="95" y="340" width="18" height="18" rx="4" transform="rotate(-20 104 349)" fill="#818cf8"/>
    <rect x="495" y="320" width="18" height="18" rx="4" transform="rotate(30 504 329)" fill="#34d399"/>
    <!-- Left Character (Bunny) -->
    <ellipse cx="165" cy="245" rx="28" ry="72" transform="rotate(-10 165 245)" fill="#ffffff" stroke="#334155" stroke-width="8"/>
    <ellipse cx="245" cy="245" rx="28" ry="72" transform="rotate(10 245 245)" fill="#ffffff" stroke="#334155" stroke-width="8"/>
    <path d="M75 800 C75 615 325 615 325 800 Z" fill="#818cf8" stroke="#312e81" stroke-width="9"/>
    <ellipse cx="205" cy="420" rx="115" ry="98" fill="#ffffff" stroke="#334155" stroke-width="9"/>
    <path d="M155 408 Q170 390 185 408" fill="none" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
    <path d="M225 408 Q240 390 255 408" fill="none" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="145" cy="434" rx="18" ry="10" fill="#fda4af"/>
    <ellipse cx="265" cy="434" rx="18" ry="10" fill="#fda4af"/>
    <path d="M188 446 Q205 462 222 446" fill="none" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
    <!-- Right Character (Kitty) -->
    <polygon points="315,355 328,245 395,315" fill="#fef3c7" stroke="#334155" stroke-width="8" stroke-linejoin="round"/>
    <polygon points="505,355 492,245 425,315" fill="#fef3c7" stroke="#334155" stroke-width="8" stroke-linejoin="round"/>
    <path d="M285 800 C285 625 535 625 535 800 Z" fill="#f472b6" stroke="#831843" stroke-width="9"/>
    <ellipse cx="410" cy="438" rx="112" ry="96" fill="#ffffff" stroke="#334155" stroke-width="9"/>
    <circle cx="370" cy="428" r="11" fill="#1e293b"/>
    <circle cx="450" cy="428" r="11" fill="#1e293b"/>
    <ellipse cx="342" cy="454" rx="17" ry="10" fill="#fda4af"/>
    <ellipse cx="478" cy="454" rx="17" ry="10" fill="#fda4af"/>
    <path d="M392 456 Q410 472 428 456" fill="none" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
  </svg>`,
];

function rasterizeSvgToPng(
  svgMarkup: string,
  aspectMode: AspectRatioMode
): Promise<string> {
  return new Promise((resolve) => {
    const outW = aspectMode === "portrait" ? 780 : 1040;
    const outH = aspectMode === "portrait" ? 1040 : 780;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(svgToDataUrl(svgMarkup));
        return;
      }
      // Cover-crop onto target aspect ratio
      const imgRatio = img.width / img.height;
      const targetRatio = outW / outH;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (imgRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else if (imgRatio < targetRatio) {
        sh = img.width / targetRatio;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(svgToDataUrl(svgMarkup));
    img.src = svgToDataUrl(svgMarkup);
  });
}

/**
 * Generate crisp cartoon character demo photos so users without a webcam
 * can try filters, frames, stickers, and downloads in one click.
 */
export async function generateDemoPhotos(
  count: number,
  aspectMode: AspectRatioMode
): Promise<string[]> {
  const selected = Array.from(
    { length: count },
    (_, i) => DEMO_SHOT_SVGS[i % DEMO_SHOT_SVGS.length]
  );
  return Promise.all(selected.map((svg) => rasterizeSvgToPng(svg, aspectMode)));
}
