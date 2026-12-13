"use client";

import { m, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { EASE } from "./Overlay";

/** Fade + rise into view once. Content stays visible without JS (see .no-js in globals.css). */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  amount = 0.15,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  amount?: number;
}) {
  return (
    <m.div
      data-reveal
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      className={className}
    >
      {children}
    </m.div>
  );
}

/** Slides a block of children up through a mask — used for large headings. */
export function MaskReveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] -mb-[0.06em] ${className ?? ""}`}>
      <m.span
        data-reveal
        className="block"
        initial={{ y: "108%" }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1, ease: EASE, delay }}
      >
        {children}
      </m.span>
    </span>
  );
}

/** Vertical parallax drift tied to scroll — transform only, so it stays on the GPU. */
export function Parallax({ children, distance = 60, className }: { children: ReactNode; distance?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return (
    <div ref={ref} className={className}>
      <m.div style={{ y }} className="will-change-transform">
        {children}
      </m.div>
    </div>
  );
}
