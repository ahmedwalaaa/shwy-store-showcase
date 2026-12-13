import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Spray-paint graffiti lettering, drawn as SVG text run through a turbulence
 * filter (rough edges + paint mist). Decorative only (aria-hidden); it is
 * rasterised once, so it costs nothing while scrolling.
 */
export function SprayText({
  text,
  className,
  viewBox = "0 0 1200 420",
  fontSize = 400,
  opacity = 0.38,
}: {
  text: string;
  className?: string;
  viewBox?: string;
  fontSize?: number;
  opacity?: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [, , w, h] = viewBox.split(" ").map(Number);
  return (
    <svg viewBox={viewBox} aria-hidden="true" focusable="false" className={cn("pointer-events-none select-none overflow-visible", className)} preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id={`${id}-spray`} x="-10%" y="-20%" width="120%" height="140%">
          {/* rough, bleeding edges */}
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="16" xChannelSelector="R" yChannelSelector="G" result="rough" />
          {/* soft overspray halo */}
          <feGaussianBlur in="rough" stdDeviation="7" result="halo" />
          {/* paint grain: speckle the alpha */}
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3.4 -1.15" result="speck" />
          <feComposite in="rough" in2="speck" operator="in" result="speckled" />
          <feMerge>
            <feMergeNode in="halo" />
            <feMergeNode in="speckled" />
          </feMerge>
        </filter>
      </defs>
      <text
        x={w / 2}
        y={h * 0.78}
        textAnchor="middle"
        fontSize={fontSize}
        fill="currentColor"
        opacity={opacity}
        filter={`url(#${id}-spray)`}
        style={{ fontFamily: "var(--font-display-face), Impact, sans-serif", letterSpacing: "0.02em" }}
        transform={`rotate(-4 ${w / 2} ${h / 2})`}
      >
        {text}
      </text>
    </svg>
  );
}
