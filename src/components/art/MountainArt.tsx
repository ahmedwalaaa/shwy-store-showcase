import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * PLACEHOLDER — a generated snowy mountain range for the manifesto band.
 * Replace by setting `manifesto.image` in src/config/brand.ts.
 */
const pts = (list: number[][]) => list.map(([x, y]) => `${x},${y}`).join(" ");

const LIT = pts([[610, 90], [597, 118], [585, 112], [570, 148], [556, 142], [530, 176], [514, 170], [492, 206], [470, 200], [440, 262], [418, 258], [390, 300], [364, 296], [330, 350], [300, 346], [250, 430], [215, 430], [150, 560], [500, 560], [520, 470], [540, 430], [556, 380], [580, 330], [596, 270], [606, 200], [612, 140]]);
const SHADE = pts([[610, 90], [626, 124], [640, 118], [660, 160], [676, 154], [700, 196], [720, 194], [760, 252], [790, 250], [830, 310], [860, 306], [910, 372], [940, 370], [990, 440], [1020, 440], [1050, 560], [500, 560], [520, 470], [540, 430], [556, 380], [580, 330], [596, 270], [606, 200], [612, 140]]);
const RIDGE = pts([[610, 90], [612, 140], [606, 200], [596, 270], [580, 330], [556, 380], [540, 430], [520, 470]]);
const LEFT_PEAK = pts([[0, 560], [0, 430], [90, 360], [150, 380], [230, 270], [262, 296], [300, 250], [338, 300], [400, 330], [330, 560]]);
const LEFT_SNOW = pts([[230, 270], [262, 296], [300, 250], [338, 300], [310, 308], [286, 290], [262, 322], [240, 300]]);
const RIGHT_PEAK = pts([[760, 560], [880, 360], [920, 330], [960, 270], [996, 310], [1040, 290], [1090, 350], [1200, 470], [1200, 560]]);
const RIGHT_SNOW = pts([[960, 270], [996, 310], [1040, 290], [1070, 328], [1040, 332], [1010, 322], [986, 352], [960, 318], [940, 322]]);

export function MountainArt({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 1200 560" className={cn("block h-full w-full", className)} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d3a52" />
          <stop offset="1" stopColor="#6a93b0" />
        </linearGradient>
        <linearGradient id={`${id}-lit`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#b7d2e5" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#7ca3c0" />
          <stop offset="1" stopColor="#2e4f68" />
        </linearGradient>
        <linearGradient id={`${id}-fog`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9c9de" stopOpacity="0" />
          <stop offset="1" stopColor="#a9c9de" stopOpacity=".6" />
        </linearGradient>
      </defs>
      <rect width="1200" height="560" fill={`url(#${id}-sky)`} />

      {/* distant ridge */}
      <polygon points="0,380 120,320 210,356 330,290 430,340 520,300 640,350 760,306 880,346 1000,296 1110,340 1200,308 1200,560 0,560" fill="#5b84a0" opacity=".55" />

      {/* side peaks */}
      <polygon points={LEFT_PEAK} fill="#4a7390" />
      <polygon points={LEFT_SNOW} fill="#dcecf7" opacity=".9" />
      <polygon points={RIGHT_PEAK} fill="#43698a" />
      <polygon points={RIGHT_SNOW} fill="#dcecf7" opacity=".9" />

      {/* main peak: shaded east face, lit west face, ridge highlight */}
      <polygon points={SHADE} fill={`url(#${id}-shade)`} />
      <polygon points={LIT} fill={`url(#${id}-lit)`} />
      <polyline points={RIDGE} fill="none" stroke="#ffffff" strokeOpacity=".7" strokeWidth="3" strokeLinejoin="round" />
      {/* rock streaks on the shaded face */}
      <path d="M640 150 L690 330 M700 200 L780 400 M760 260 L880 480 M830 310 L960 520" stroke="#1f3b52" strokeOpacity=".28" strokeWidth="3" fill="none" />
      {/* snow streaks on the lit face */}
      <path d="M560 160 L500 330 M500 210 L400 400 M440 260 L330 470" stroke="#9cc0d8" strokeOpacity=".45" strokeWidth="3" fill="none" />

      {/* mist + foreground */}
      <rect y="340" width="1200" height="220" fill={`url(#${id}-fog)`} />
      <path d="M0 500 C180 462 380 520 600 492 C820 464 1020 520 1200 480 V560 H0Z" fill="#294a60" opacity=".9" />
      <path d="M0 530 C240 504 460 548 700 526 C900 508 1060 540 1200 520 V560 H0Z" fill="#1f3a4f" />
    </svg>
  );
}
