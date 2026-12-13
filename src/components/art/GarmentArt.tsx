import { useId, type ReactNode } from "react";
import { brand } from "@/config/brand";
import type { GarmentType, GraphicStyle } from "@/data/types";
import { cn, luminance, printColor, shade } from "@/lib/utils";
import { MarkShapes } from "./BrandMark";

/**
 * PLACEHOLDER PRODUCT ART
 * Procedurally drawn garment illustrations so the store looks finished before
 * you have photography. Real photos replace this automatically — see
 * `images` on each colorway in src/data/products.ts.
 */

export type ArtView = "front" | "back" | "detail" | "mood";

interface Props {
  type: GarmentType;
  color: string;
  front?: GraphicStyle;
  back?: GraphicStyle;
  text?: string[];
  view?: ArtView;
  /** Product name — drives the typographic "mood" view and the aria-label. */
  title?: string;
  className?: string;
  /** Draw the soft ground shadow under the garment (default true). */
  floor?: boolean;
}

const DISPLAY = "var(--font-display-face), Impact, 'Arial Narrow Bold', sans-serif";
const MONO = "var(--font-mono-face), ui-monospace, Menlo, monospace";

interface Tone {
  base: string;
  hi: string;
  lo: string;
  deep: string;
  rib: string;
  ink: string;
  stitch: string;
  edge: string;
}

function makeTone(hex: string): Tone {
  const light = luminance(hex) > 0.32;
  return {
    base: hex,
    hi: shade(hex, light ? 0.1 : 0.16),
    lo: shade(hex, light ? -0.18 : -0.4),
    deep: shade(hex, light ? -0.4 : -0.62),
    rib: shade(hex, light ? -0.1 : 0.07),
    ink: printColor(hex),
    stitch: shade(hex, light ? -0.32 : 0.28),
    edge: luminance(hex) < 0.08 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.3)",
  };
}

interface Ids {
  s: string;
  v: string;
  weave: string;
  floor: string;
  grid: string;
  knit: string;
}

interface Ctx {
  t: Tone;
  ids: Ids;
  back: boolean;
  print: ReactNode;
  detail: boolean;
  style: GraphicStyle;
}

/** A filled shape with soft shading overlays so flat color reads as fabric. */
function Piece({ d, fill, ctx, weave, edge = true }: { d: string; fill: string; ctx: Ctx; weave?: boolean; edge?: boolean }) {
  return (
    <g>
      <path d={d} fill={fill} stroke={edge ? ctx.t.edge : "none"} strokeWidth={1.4} strokeLinejoin="round" />
      <path d={d} fill={`url(#${ctx.ids.s})`} />
      <path d={d} fill={`url(#${ctx.ids.v})`} />
      {weave && ctx.detail && <path d={d} fill={`url(#${ctx.ids.weave})`} />}
    </g>
  );
}

const Fold = ({ d }: { d: string }) => (
  <>
    <path d={d} fill="none" stroke="rgba(0,0,0,.26)" strokeWidth={2.2} strokeLinecap="round" />
    <path d={d} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={1.2} strokeLinecap="round" transform="translate(2 2)" />
  </>
);

const Stitch = ({ d, color }: { d: string; color: string }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={1.4} strokeDasharray="5 4" strokeLinecap="round" opacity={0.75} />
);

/* ── Garment bodies ─────────────────────────────────────────────────── */

const shortBody = (neck: number) =>
  `M158 58 L84 86 L26 176 L74 208 L112 180 L106 440 L294 440 L288 180 L326 208 L374 176 L316 86 L242 58 Q200 ${neck} 158 58 Z`;
const longBody = (neck: number) =>
  `M158 58 L92 80 L46 250 L40 420 L88 430 L102 270 L112 172 L110 440 L290 440 L288 172 L298 270 L312 430 L360 420 L354 250 L308 80 L242 58 Q200 ${neck} 158 58 Z`;

function Tee({ ctx, long }: { ctx: Ctx; long?: boolean }) {
  const { t, back } = ctx;
  const neck = back ? 78 : 106;
  const d = long ? longBody(neck) : shortBody(neck);
  return (
    <g>
      <Piece d={d} fill={t.base} ctx={ctx} weave />
      <Fold d="M150 112 Q128 126 118 176" />
      <Fold d="M250 112 Q272 126 282 176" />
      <Fold d="M150 300 Q200 318 252 298" />
      <Fold d="M138 380 Q150 392 170 394" />
      {long ? (
        <>
          <Piece d="M41 396 L90 404 L88 430 L40 420 Z" fill={t.rib} ctx={ctx} />
          <Piece d="M359 396 L310 404 L312 430 L360 420 Z" fill={t.rib} ctx={ctx} />
          <Stitch d="M114 428 L286 428" color={t.stitch} />
          {ctx.style === "stripe" && <SleeveBands ctx={ctx} />}
        </>
      ) : (
        <>
          <Stitch d="M34 172 L78 202" color={t.stitch} />
          <Stitch d="M366 172 L322 202" color={t.stitch} />
          <Stitch d="M112 426 L288 426" color={t.stitch} />
        </>
      )}
      <path d={`M158 58 Q200 ${neck} 242 58`} fill="none" stroke={t.rib} strokeWidth={11} strokeLinecap="round" />
      <path d={`M158 58 Q200 ${neck} 242 58`} fill="none" stroke="rgba(0,0,0,.25)" strokeWidth={1.4} transform="translate(0 6)" />
      {back && <rect x={184} y={78} width={32} height={14} rx={2} fill={t.lo} />}
      {ctx.print}
    </g>
  );
}

function SleeveBands({ ctx }: { ctx: Ctx }) {
  const ink = ctx.t.ink;
  return (
    <g fill={ink} opacity={0.9}>
      <polygon points="43,296 99,300 99,309 43,305" />
      <polygon points="43,314 98,318 98,327 43,323" />
      <polygon points="357,296 301,300 301,309 357,305" />
      <polygon points="357,314 302,318 302,327 357,323" />
    </g>
  );
}

function Crewneck({ ctx }: { ctx: Ctx }) {
  const { t, back } = ctx;
  const neck = back ? 82 : 112;
  return (
    <g>
      <Piece d={longBody(neck)} fill={t.base} ctx={ctx} weave />
      <Fold d="M150 112 Q130 128 120 176" />
      <Fold d="M250 112 Q270 128 280 176" />
      <Fold d="M146 318 Q198 334 254 314" />
      <Piece d="M41 396 L90 404 L88 430 L40 420 Z" fill={t.rib} ctx={ctx} />
      <Piece d="M359 396 L310 404 L312 430 L360 420 Z" fill={t.rib} ctx={ctx} />
      <Piece d="M110 414 L290 414 L290 440 L110 440 Z" fill={t.rib} ctx={ctx} />
      {[130, 150, 170, 190, 210, 230, 250, 270].map((x) => (
        <path key={x} d={`M${x} 416 L${x} 438`} stroke="rgba(0,0,0,.25)" strokeWidth={1.4} />
      ))}
      <path d={`M158 58 Q200 ${neck} 242 58`} fill="none" stroke={t.rib} strokeWidth={17} strokeLinecap="round" />
      <path d={`M158 58 Q200 ${neck} 242 58`} fill="none" stroke="rgba(0,0,0,.28)" strokeWidth={1.4} transform="translate(0 9)" />
      {ctx.print}
    </g>
  );
}

function Hoodie({ ctx }: { ctx: Ctx }) {
  const { t, back } = ctx;
  return (
    <g>
      <Piece d="M142 76 C118 26 158 4 200 4 C242 4 282 26 258 76 Z" fill={t.base} ctx={ctx} weave />
      {!back && <path d="M158 74 C148 40 174 20 200 20 C226 20 252 40 242 74 Q200 112 158 74 Z" fill={t.deep} />}
      <Piece d={longBody(back ? 90 : 124)} fill={t.base} ctx={ctx} weave />
      <Fold d="M150 120 Q130 134 120 180" />
      <Fold d="M250 120 Q270 134 280 180" />
      <Piece d="M41 396 L90 404 L88 430 L40 420 Z" fill={t.rib} ctx={ctx} />
      <Piece d="M359 396 L310 404 L312 430 L360 420 Z" fill={t.rib} ctx={ctx} />
      <Piece d="M110 416 L290 416 L290 440 L110 440 Z" fill={t.rib} ctx={ctx} />
      {back ? (
        <>
          <Piece d="M142 76 C118 26 158 4 200 4 C242 4 282 26 258 76 Q200 136 142 76 Z" fill={t.base} ctx={ctx} weave />
          <path d="M200 8 Q196 70 200 118" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth={2} />
        </>
      ) : (
        <>
          <Piece d="M146 66 Q200 132 254 66 L266 84 Q200 156 134 84 Z" fill={t.base} ctx={ctx} />
          <path d="M186 106 Q184 142 180 178" fill="none" stroke={t.ink} strokeWidth={3.6} strokeLinecap="round" opacity={0.92} />
          <path d="M214 106 Q216 142 220 178" fill="none" stroke={t.ink} strokeWidth={3.6} strokeLinecap="round" opacity={0.92} />
          <circle cx={180} cy={182} r={3.6} fill={t.ink} />
          <circle cx={220} cy={182} r={3.6} fill={t.ink} />
          <Piece d="M136 332 L264 332 L286 418 L114 418 Z" fill={t.base} ctx={ctx} weave />
          <path d="M136 332 L114 418 M264 332 L286 418" stroke={t.deep} strokeWidth={2} fill="none" opacity={0.7} />
          <Stitch d="M142 342 L258 342" color={t.stitch} />
        </>
      )}
      {ctx.print}
    </g>
  );
}

function Jacket({ ctx }: { ctx: Ctx }) {
  const { t, back } = ctx;
  return (
    <g>
      <Piece d={longBody(back ? 84 : 100)} fill={t.base} ctx={ctx} weave />
      <Fold d="M150 120 Q130 134 120 180" />
      <Fold d="M250 120 Q270 134 280 180" />
      <Fold d="M140 330 Q150 360 146 392" />
      <Fold d="M260 330 Q250 360 254 392" />
      <Piece d="M41 392 L90 400 L88 430 L40 420 Z" fill={t.rib} ctx={ctx} />
      <Piece d="M359 392 L310 400 L312 430 L360 420 Z" fill={t.rib} ctx={ctx} />
      <Piece d="M110 410 L290 410 L290 440 L110 440 Z" fill={t.rib} ctx={ctx} />
      {[130, 148, 166, 184, 216, 234, 252, 270].map((x) => (
        <path key={x} d={`M${x} 412 L${x} 438`} stroke="rgba(0,0,0,.28)" strokeWidth={1.4} />
      ))}
      <Piece d="M146 66 L154 34 Q200 54 246 34 L254 66 Q200 104 146 66 Z" fill={t.rib} ctx={ctx} />
      {!back && (
        <>
          <path d="M200 98 L200 412" stroke={t.deep} strokeWidth={3} />
          <path d="M200 98 L200 412" stroke={t.ink} strokeWidth={4} strokeDasharray="2 3" opacity={0.55} />
          <rect x={196.5} y={96} width={7} height={16} rx={2} fill={t.ink} />
          <path d="M126 296 L160 372" stroke={t.deep} strokeWidth={3} strokeLinecap="round" />
          <path d="M274 296 L240 372" stroke={t.deep} strokeWidth={3} strokeLinecap="round" />
        </>
      )}
      {back && <path d="M200 90 L200 410" stroke="rgba(0,0,0,.3)" strokeWidth={2} />}
      {ctx.print}
    </g>
  );
}

/* sleeve edges of the puffer, so quilting lines can span arm-to-arm */
const pufXOut = (y: number) => (y < 250 ? 82 - (44 * (y - 90)) / 160 : 38 - (8 * (y - 250)) / 168);
const pufXIn = (y: number) => (y < 290 ? 116 - (8 * (y - 182)) / 108 : 108 - (14 * (y - 290)) / 134);

function Puffer({ ctx }: { ctx: Ctx }) {
  const { t, back } = ctx;
  const body =
    "M150 64 L82 90 L38 250 L30 418 Q60 432 94 424 L108 290 L116 182 L108 440 Q200 458 292 440 L284 182 L292 290 L306 424 Q340 432 370 418 L362 250 L318 90 L250 64 Q200 106 150 64 Z";
  const bands = [146, 190, 234, 278, 322, 366, 410];
  const sleeve = [205, 250, 295, 340, 385];
  return (
    <g>
      {/* hood, behind the body */}
      <Piece d="M138 82 C114 34 152 2 200 2 C248 2 286 34 262 82 Z" fill={t.base} ctx={ctx} weave />
      {!back && <path d="M156 80 C148 46 174 24 200 24 C226 24 252 46 244 80 Q200 114 156 80 Z" fill={t.deep} />}

      <Piece d={body} fill={t.base} ctx={ctx} weave />

      {/* quilted baffles: torso + sleeves */}
      {bands.map((y) => (
        <Fold key={y} d={`M114 ${y} Q200 ${y + 11} 286 ${y}`} />
      ))}
      {sleeve.map((y) => (
        <g key={y}>
          <Fold d={`M${pufXOut(y) + 3} ${y} Q${(pufXOut(y) + pufXIn(y)) / 2} ${y + 7} ${pufXIn(y) - 2} ${y}`} />
          <Fold d={`M${400 - pufXOut(y) - 3} ${y} Q${400 - (pufXOut(y) + pufXIn(y)) / 2} ${y + 7} ${400 - pufXIn(y) + 2} ${y}`} />
        </g>
      ))}
      {/* puffy highlights along each baffle */}
      {bands.map((y) => (
        <path key={`h${y}`} d={`M130 ${y + 14} Q200 ${y + 25} 270 ${y + 14}`} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={9} strokeLinecap="round" />
      ))}

      {/* elasticated cuffs */}
      <Piece d="M31 402 L96 410 L94 424 Q60 432 30 418 Z" fill={t.rib} ctx={ctx} />
      <Piece d="M369 402 L304 410 L306 424 Q340 432 370 418 Z" fill={t.rib} ctx={ctx} />

      {back ? (
        <>
          <Piece d="M138 82 C114 34 152 2 200 2 C248 2 286 34 262 82 Q200 142 138 82 Z" fill={t.base} ctx={ctx} weave />
          <path d="M200 6 Q196 70 200 124" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth={2} />
          <path d="M200 124 L200 446" stroke="rgba(0,0,0,.28)" strokeWidth={2} />
        </>
      ) : (
        <>
          {/* puffy collar ring + zip */}
          <Piece d="M142 68 Q200 128 258 68 L272 92 Q200 160 128 92 Z" fill={t.base} ctx={ctx} />
          <path d="M142 68 Q200 128 258 68" fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={3} />
          <path d="M200 112 L200 448" stroke={t.deep} strokeWidth={3.4} />
          <path d="M200 112 L200 448" stroke={t.ink} strokeWidth={4} strokeDasharray="2 3" opacity={0.5} />
          <path d="M207 116 L207 446" stroke={t.stitch} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.6} />
          <rect x={196.5} y={110} width={7} height={18} rx={2} fill={t.ink} opacity={0.9} />
          {/* hand pocket zips */}
          <path d="M132 312 L148 396" stroke={t.deep} strokeWidth={3} strokeLinecap="round" />
          <path d="M268 312 L252 396" stroke={t.deep} strokeWidth={3} strokeLinecap="round" />
          {/* hood drawcord */}
          <path d="M178 104 Q176 140 172 168" fill="none" stroke={t.ink} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
          <path d="M222 104 Q224 140 228 168" fill="none" stroke={t.ink} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
        </>
      )}
      {ctx.print}
    </g>
  );
}

const pantBase = (tapered: boolean) =>
  tapered
    ? "M112 40 L288 40 L304 120 L310 420 L284 472 L220 472 L200 192 L180 472 L116 472 L90 420 L96 120 Z"
    : "M112 40 L288 40 L304 120 L330 468 L222 474 L200 190 L178 474 L70 468 L96 120 Z";

function Pants({ ctx, kind }: { ctx: Ctx; kind: "cargo" | "sweatpant" }) {
  const { t, back } = ctx;
  const tapered = kind === "sweatpant";
  return (
    <g>
      <Piece d={pantBase(tapered)} fill={t.base} ctx={ctx} weave />
      <Fold d="M118 150 Q112 190 118 240" />
      <Fold d="M282 150 Q288 190 282 240" />
      <Fold d="M92 340 Q130 352 160 346" />
      <Fold d="M308 340 Q270 352 240 346" />
      <Piece d="M112 40 L288 40 L291 72 L109 72 Z" fill={t.rib} ctx={ctx} />
      {[128, 164, 236, 272].map((x) => (
        <rect key={x} x={x - 3} y={38} width={6} height={38} rx={1} fill={t.lo} opacity={0.9} />
      ))}
      {tapered ? (
        <>
          <Piece d="M100 440 L182 440 L180 472 L116 472 Z" fill={t.rib} ctx={ctx} />
          <Piece d="M300 440 L218 440 L220 472 L284 472 Z" fill={t.rib} ctx={ctx} />
          {[116, 134, 152, 168].map((x) => (
            <path key={x} d={`M${x} 442 L${x - 2} 470`} stroke="rgba(0,0,0,.25)" strokeWidth={1.2} />
          ))}
          {[284, 266, 248, 232].map((x) => (
            <path key={x} d={`M${x} 442 L${x + 2} 470`} stroke="rgba(0,0,0,.25)" strokeWidth={1.2} />
          ))}
          {!back && (
            <>
              <path d="M178 58 Q176 100 168 132" stroke={t.ink} strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.9} />
              <path d="M222 58 Q224 100 232 132" stroke={t.ink} strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.9} />
            </>
          )}
        </>
      ) : (
        <>
          <Stitch d="M72 450 L176 454" color={t.stitch} />
          <Stitch d="M224 454 L328 450" color={t.stitch} />
          {!back && (
            <>
              <Piece d="M92 212 L146 216 L143 298 L86 294 Z" fill={t.base} ctx={ctx} weave />
              <Piece d="M92 212 L146 216 L145 240 L90 236 Z" fill={t.rib} ctx={ctx} />
              <Piece d="M308 212 L254 216 L257 298 L314 294 Z" fill={t.base} ctx={ctx} weave />
              <Piece d="M308 212 L254 216 L255 240 L310 236 Z" fill={t.rib} ctx={ctx} />
              <circle cx={119} cy={238} r={4} fill={t.ink} opacity={0.8} />
              <circle cx={281} cy={238} r={4} fill={t.ink} opacity={0.8} />
            </>
          )}
        </>
      )}
      {!back ? (
        <>
          <path d="M200 72 L200 190" stroke={t.deep} strokeWidth={2} opacity={0.8} />
          <path d="M200 72 Q218 76 216 120" stroke={t.deep} strokeWidth={2} fill="none" opacity={0.6} />
          <circle cx={200} cy={56} r={6} fill={t.lo} stroke={t.ink} strokeWidth={1.4} />
        </>
      ) : (
        <>
          <path d="M138 100 L186 100 L186 150 L162 162 L138 150 Z" fill="none" stroke={t.deep} strokeWidth={2} opacity={0.8} />
          <path d="M262 100 L214 100 L214 150 L238 162 L262 150 Z" fill="none" stroke={t.deep} strokeWidth={2} opacity={0.8} />
        </>
      )}
      {ctx.style === "stripe" && (
        <>
          <path d={tapered ? "M101 74 L98 420" : "M100 76 L80 460"} stroke={t.ink} strokeWidth={9} opacity={0.85} fill="none" />
          <path d={tapered ? "M299 74 L302 420" : "M300 76 L320 460"} stroke={t.ink} strokeWidth={9} opacity={0.85} fill="none" />
        </>
      )}
      {ctx.print}
    </g>
  );
}

function Shorts({ ctx }: { ctx: Ctx }) {
  const { t, back } = ctx;
  return (
    <g>
      <Piece d="M110 90 L290 90 L306 150 L324 336 L214 342 L200 214 L186 342 L76 336 L94 150 Z" fill={t.base} ctx={ctx} weave />
      <Fold d="M120 180 Q116 230 122 280" />
      <Fold d="M280 180 Q284 230 278 280" />
      <Piece d="M110 90 L290 90 L292 124 L108 124 Z" fill={t.rib} ctx={ctx} />
      <Stitch d="M82 320 L184 324" color={t.stitch} />
      <Stitch d="M216 324 L318 320" color={t.stitch} />
      {!back ? (
        <>
          <path d="M200 124 L200 214" stroke={t.deep} strokeWidth={2} opacity={0.8} />
          <path d="M184 108 Q182 150 174 176" stroke={t.ink} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.9} />
          <path d="M216 108 Q218 150 226 176" stroke={t.ink} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.9} />
        </>
      ) : (
        <path d="M140 140 L186 140 L186 186 L140 186 Z M214 140 L260 140 L260 186 L214 186 Z" fill="none" stroke={t.deep} strokeWidth={2} opacity={0.7} />
      )}
      {ctx.style === "stripe" && (
        <>
          <path d="M100 126 L82 332" stroke={t.ink} strokeWidth={9} opacity={0.85} fill="none" />
          <path d="M300 126 L318 332" stroke={t.ink} strokeWidth={9} opacity={0.85} fill="none" />
        </>
      )}
      {ctx.print}
    </g>
  );
}

function Cap({ ctx }: { ctx: Ctx }) {
  const { t, back } = ctx;
  return (
    <g>
      <Piece d="M96 300 C92 190 128 120 200 120 C272 120 308 190 304 300 Z" fill={t.base} ctx={ctx} weave />
      <path d="M200 124 L200 300" stroke={t.deep} strokeWidth={1.6} opacity={0.7} />
      <path d="M200 126 C162 172 152 240 150 300" stroke={t.deep} strokeWidth={1.6} fill="none" opacity={0.6} />
      <path d="M200 126 C238 172 248 240 250 300" stroke={t.deep} strokeWidth={1.6} fill="none" opacity={0.6} />
      <circle cx={200} cy={122} r={7} fill={t.lo} stroke={t.edge} />
      <circle cx={152} cy={176} r={2.6} fill={t.deep} />
      <circle cx={248} cy={176} r={2.6} fill={t.deep} />
      {!back ? (
        <>
          <Piece d="M104 298 C146 290 254 290 296 298 C312 332 256 360 200 360 C144 360 88 332 104 298 Z" fill={t.lo} ctx={ctx} weave />
          <path d="M116 306 C150 299 250 299 284 306" fill="none" stroke={t.stitch} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.7} />
          <path d="M200 304 L200 352" stroke={t.deep} strokeWidth={1.2} opacity={0.5} />
        </>
      ) : (
        <>
          <Piece d="M100 296 Q200 316 300 296 L304 336 Q200 358 96 336 Z" fill={t.lo} ctx={ctx} />
          <rect x={186} y={308} width={28} height={22} rx={3} fill="#9a9690" stroke="rgba(0,0,0,.4)" />
          <rect x={192} y={314} width={16} height={10} rx={1.5} fill="none" stroke="rgba(0,0,0,.45)" />
        </>
      )}
      {ctx.print}
    </g>
  );
}

function Beanie({ ctx }: { ctx: Ctx }) {
  const { t } = ctx;
  return (
    <g>
      <Piece d="M104 300 C98 172 148 108 200 108 C252 108 302 172 296 300 Z" fill={t.base} ctx={ctx} />
      <path d="M104 300 C98 172 148 108 200 108 C252 108 302 172 296 300 Z" fill={`url(#${ctx.ids.knit})`} opacity={0.9} />
      <Piece d="M92 272 Q200 292 308 272 L316 352 Q200 378 84 352 Z" fill={t.rib} ctx={ctx} />
      <path d="M92 272 Q200 292 308 272 L316 352 Q200 378 84 352 Z" fill={`url(#${ctx.ids.knit})`} opacity={0.6} />
      <rect x={168} y={308} width={64} height={30} rx={3} fill={t.lo} stroke={t.edge} />
      {ctx.print}
    </g>
  );
}

function Sling({ ctx }: { ctx: Ctx }) {
  const { t, back } = ctx;
  return (
    <g>
      <path d="M270 186 C306 124 326 72 346 14" stroke={t.lo} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M130 372 C100 412 70 450 36 492" stroke={t.lo} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M270 186 C306 124 326 72 346 14" stroke={t.stitch} strokeWidth={1.2} strokeDasharray="5 4" fill="none" opacity={0.6} />
      <Piece d="M150 176 L250 176 Q292 176 292 220 L292 340 Q292 388 246 388 L154 388 Q108 388 108 340 L108 220 Q108 176 150 176 Z" fill={t.base} ctx={ctx} weave />
      {!back && (
        <>
          <path d="M122 258 L278 258" stroke={t.deep} strokeWidth={2.4} />
          <rect x={192} y={252} width={16} height={12} rx={3} fill={t.ink} opacity={0.85} />
          <rect x={178} y={380} width={44} height={26} rx={4} fill="#8f8b84" stroke="rgba(0,0,0,.45)" />
          <rect x={186} y={387} width={28} height={12} rx={2} fill="none" stroke="rgba(0,0,0,.45)" />
        </>
      )}
      {back && <rect x={140} y={212} width={120} height={140} rx={18} fill="none" stroke={t.deep} strokeWidth={2} opacity={0.6} />}
      {ctx.print}
    </g>
  );
}

function Tote({ ctx }: { ctx: Ctx }) {
  const { t } = ctx;
  return (
    <g>
      <path d="M150 196 C150 100 250 100 250 196" fill="none" stroke={t.lo} strokeWidth={15} strokeLinecap="round" />
      <path d="M150 196 C150 100 250 100 250 196" fill="none" stroke={t.stitch} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.65} />
      <Piece d="M106 190 L294 190 L304 442 L96 442 Z" fill={t.base} ctx={ctx} weave />
      <Fold d="M120 250 Q160 262 200 252" />
      <Fold d="M280 330 Q240 340 210 332" />
      <rect x={140} y={188} width={22} height={34} fill={t.lo} opacity={0.9} />
      <rect x={238} y={188} width={22} height={34} fill={t.lo} opacity={0.9} />
      <Stitch d="M110 214 L290 214" color={t.stitch} />
      <Stitch d="M100 428 L300 428" color={t.stitch} />
      {ctx.print}
    </g>
  );
}

/* ── Print graphics ─────────────────────────────────────────────────── */

const PLACE: Record<GarmentType, { f: [number, number, number]; b: [number, number, number] }> = {
  tee: { f: [200, 182, 170], b: [200, 206, 224] },
  longsleeve: { f: [200, 186, 170], b: [200, 206, 224] },
  hoodie: { f: [200, 244, 150], b: [200, 220, 224] },
  crewneck: { f: [200, 196, 170], b: [200, 214, 224] },
  jacket: { f: [252, 172, 62], b: [200, 220, 224] },
  puffer: { f: [256, 176, 60], b: [200, 236, 224] },
  cargo: { f: [262, 108, 54], b: [200, 126, 90] },
  sweatpant: { f: [262, 150, 50], b: [200, 150, 80] },
  shorts: { f: [258, 190, 50], b: [200, 232, 70] },
  cap: { f: [200, 214, 76], b: [200, 214, 60] },
  beanie: { f: [200, 324, 60], b: [200, 324, 60] },
  sling: { f: [200, 314, 96], b: [200, 300, 96] },
  tote: { f: [200, 326, 150], b: [200, 326, 150] },
};

const SMALL_ONLY = new Set<GarmentType>(["cargo", "sweatpant", "shorts", "cap", "beanie", "sling", "jacket", "puffer"]);

function Print({ type, style, text, ink, back, ids }: { type: GarmentType; style: GraphicStyle; text: string[]; ink: string; back: boolean; ids: Ids }) {
  const [cx, cy, w] = PLACE[type][back ? "b" : "f"];
  let s = style;
  // Big graphics only make sense on tops, totes and the back of jackets.
  if (SMALL_ONLY.has(type) && ["stack", "big", "grid"].includes(s) && !((type === "jacket" || type === "puffer") && back) && type !== "sling") s = "wordmark";
  if (type === "sling" && s !== "none") s = "wordmark";
  if (s === "none" || s === "stripe") return null;

  const word = brand.logo.wordmark;
  const lines = text.length ? text : [word];
  const maxLen = Math.max(...lines.map((l) => l.length));
  const textProps = { fill: ink, textAnchor: "middle" as const, style: { fontFamily: DISPLAY } };

  if (s === "wordmark") {
    const fs = Math.max(11, Math.min(w * 0.2, 34));
    return (
      <text x={cx} y={cy} fontSize={fs} letterSpacing={fs * 0.1} {...textProps}>
        {word}
      </text>
    );
  }
  if (s === "mark") {
    const size = Math.max(22, w * 0.44);
    return (
      <g transform={`translate(${cx - size / 2} ${cy - size / 2}) scale(${size / 24})`} fill={ink}>
        <MarkShapes />
      </g>
    );
  }
  if (s === "stack") {
    const fs = Math.min(w * 0.36, w / (maxLen * 0.47));
    const lh = fs * 0.98;
    const y0 = cy - ((lines.length - 1) * lh) / 2 + fs * 0.34;
    return (
      <g>
        {lines.map((l, i) => (
          <text key={i} x={cx} y={y0 + i * lh} fontSize={fs} letterSpacing={fs * 0.02} {...textProps}>
            {l}
          </text>
        ))}
        <text x={cx} y={cy + (lines.length * lh) / 2 + 12} fontSize={8.5} letterSpacing={3} fill={ink} textAnchor="middle" opacity={0.75} style={{ fontFamily: MONO }}>
          {brand.name} / SS26
        </text>
      </g>
    );
  }
  if (s === "big") {
    const t0 = lines[0];
    const fs = Math.min(w * 0.58, w / (t0.length * 0.47));
    return (
      <g>
        <rect x={cx - w / 2} y={cy - fs * 0.86} width={w} height={2} fill={ink} opacity={0.9} />
        <text x={cx} y={cy + fs * 0.26} fontSize={fs} letterSpacing={fs * 0.02} {...textProps}>
          {t0}
        </text>
        <rect x={cx - w / 2} y={cy + fs * 0.4} width={w} height={2} fill={ink} opacity={0.9} />
        <text x={cx} y={cy + fs * 0.4 + 16} fontSize={8.5} letterSpacing={3.2} fill={ink} textAnchor="middle" opacity={0.75} style={{ fontFamily: MONO }}>
          {brand.legalName.toUpperCase()} — EST. 2026
        </text>
      </g>
    );
  }
  // grid
  const h = w * 0.6;
  return (
    <g>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill={`url(#${ids.grid})`} stroke={ink} strokeWidth={1.4} opacity={0.9} />
      <text x={cx} y={cy + h / 2 + 16} fontSize={8.5} letterSpacing={3} fill={ink} textAnchor="middle" opacity={0.75} style={{ fontFamily: MONO }}>
        GRID / 03
      </text>
    </g>
  );
}

/** Chest-stripe bands for tops (sleeve/leg stripes are drawn by the garment). */
function ChestStripe({ type, ink }: { type: GarmentType; ink: string }) {
  if (!["tee", "longsleeve", "hoodie", "crewneck", "jacket"].includes(type)) return null;
  const [cx, cy, w] = PLACE[type].f;
  const y = type === "hoodie" ? 196 : cy - 34;
  return (
    <g fill={ink} opacity={0.9}>
      <rect x={cx - w / 2} y={y} width={w} height={8} />
      <rect x={cx - w / 2} y={y + 15} width={w} height={8} />
    </g>
  );
}

const DETAIL_BOX: Record<GarmentType, string> = {
  tee: "100 56 200 250",
  longsleeve: "100 56 200 250",
  hoodie: "100 40 200 250",
  crewneck: "100 56 200 250",
  jacket: "100 40 200 250",
  puffer: "100 30 200 250",
  cargo: "60 150 200 250",
  sweatpant: "100 30 200 250",
  shorts: "100 70 200 250",
  cap: "90 90 220 275",
  beanie: "90 96 220 275",
  sling: "100 160 200 250",
  tote: "100 160 200 250",
};

const LABEL: Record<GarmentType, string> = {
  tee: "T-shirt",
  longsleeve: "Long sleeve",
  hoodie: "Hoodie",
  crewneck: "Crewneck sweatshirt",
  jacket: "Jacket",
  puffer: "Puffer jacket",
  cargo: "Cargo pants",
  sweatpant: "Sweatpants",
  shorts: "Shorts",
  cap: "Cap",
  beanie: "Beanie",
  sling: "Sling bag",
  tote: "Tote bag",
};

export function GarmentArt({ type, color, front = "none", back = "none", text = [], view = "front", title, className, floor = true }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = makeTone(color);
  const isBack = view === "back";
  const detail = view === "detail";
  const style = isBack ? back : front;
  const ids: Ids = {
    s: `${uid}s`,
    v: `${uid}v`,
    weave: `${uid}w`,
    floor: `${uid}f`,
    grid: `${uid}g`,
    knit: `${uid}k`,
  };

  const printEl = (
    <>
      {style === "stripe" && !isBack && <ChestStripe type={type} ink={t.ink} />}
      <Print type={type} style={style} text={text} ink={t.ink} back={isBack} ids={ids} />
    </>
  );
  const ctx: Ctx = { t, ids, back: isBack, print: printEl, detail, style };

  const body = (() => {
    switch (type) {
      case "tee":
        return <Tee ctx={ctx} />;
      case "longsleeve":
        return <Tee ctx={ctx} long />;
      case "crewneck":
        return <Crewneck ctx={ctx} />;
      case "hoodie":
        return <Hoodie ctx={ctx} />;
      case "jacket":
        return <Jacket ctx={ctx} />;
      case "puffer":
        return <Puffer ctx={ctx} />;
      case "cargo":
        return <Pants ctx={ctx} kind="cargo" />;
      case "sweatpant":
        return <Pants ctx={ctx} kind="sweatpant" />;
      case "shorts":
        return <Shorts ctx={ctx} />;
      case "cap":
        return <Cap ctx={ctx} />;
      case "beanie":
        return <Beanie ctx={ctx} />;
      case "sling":
        return <Sling ctx={ctx} />;
      case "tote":
        return <Tote ctx={ctx} />;
    }
  })();

  const name = title ?? LABEL[type];
  const viewLabel = view === "front" ? "front view" : view === "back" ? "back view" : view === "detail" ? "close-up" : "lookbook";
  const mood = view === "mood";
  const words = (title ?? brand.name).toUpperCase().split(/\s+/).slice(0, 3);

  return (
    <svg
      viewBox={detail ? DETAIL_BOX[type] : "0 0 400 500"}
      className={cn("block h-full w-full", className)}
      role="img"
      aria-label={`${name}, ${viewLabel} (placeholder illustration)`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={ids.s} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".34" />
        </linearGradient>
        <linearGradient id={ids.v} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".07" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
        <radialGradient id={ids.floor}>
          <stop offset="0" stopColor="#000" stopOpacity=".5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        {/* Patterns are costly to paint, so each one exists only where it is actually used. */}
        {detail && (
          <pattern id={ids.weave} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="2.2" fill="#fff" opacity=".055" />
            <rect y="2.2" width="5" height="2.8" fill="#000" opacity=".07" />
          </pattern>
        )}
        {(front === "grid" || back === "grid") && (
          <pattern id={ids.grid} width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M7 3.5v7M3.5 7h7" stroke={t.ink} strokeWidth="1.3" fill="none" />
          </pattern>
        )}
        {type === "beanie" && (
          <pattern id={ids.knit} width="7" height="9" patternUnits="userSpaceOnUse">
            <path d="M0 0l3.5 4.5L7 0M0 4.5L3.5 9 7 4.5" stroke="#000" strokeOpacity=".28" strokeWidth="1.1" fill="none" />
          </pattern>
        )}
      </defs>

      {mood && (
        <g aria-hidden="true">
          {words.map((w, i) => (
            <text
              key={w + i}
              x={14}
              y={92 + i * 116}
              fontSize={118}
              style={{ fontFamily: DISPLAY, fill: "none", stroke: "var(--fg)", strokeOpacity: 0.34, strokeWidth: 1.4 }}
            >
              {w}
            </text>
          ))}
          <text x={22} y={478} fontSize={10} letterSpacing={3.4} style={{ fontFamily: MONO, fill: "var(--fg)", opacity: 0.7 }}>
            {brand.name} — SS26 LOOKBOOK
          </text>
        </g>
      )}

      {!detail && floor && (
        <ellipse cx={200} cy={mood ? 458 : 466} rx={mood ? 120 : 150} ry={mood ? 12 : 16} fill={`url(#${ids.floor})`} />
      )}

      <g transform={detail ? undefined : mood ? "translate(88 118) scale(.64)" : "translate(28 32) scale(.86)"}>{body}</g>
    </svg>
  );
}
