"use client";

import { animate, useMotionValue, useReducedMotion, type AnimationPlaybackControlsWithThen } from "framer-motion";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Product } from "@/data/types";
import { cn } from "@/lib/utils";
import { GarmentArt } from "../art/GarmentArt";
import { ProductCutout } from "../art/ProductCutout";
import { ArrowsLeftRightIcon } from "../ui/icons";
import { createViewer, rasterizePhoto, rasterizeSvg, type Viewer } from "./inflate3d";
import { SlabStage } from "./SlabStage";

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const SPRING = { type: "spring", stiffness: 140, damping: 22 } as const;

/**
 * One product image the shopper can spin in 3D. Drag (or use the buttons / arrow
 * keys) to rotate 360°. The product is a real, lit 3D shape (see `inflate3d.ts`):
 * its front and back art wrapped onto a puffy form. The picture shows instantly
 * (flat) and the 3D swaps in as soon as it is ready. Devices without WebGL fall
 * back to a simple CSS slab (`SlabStage`).
 */
export function Product3D({ product, colorIndex }: { product: Product; colorIndex: number }) {
  const reduce = useReducedMotion();
  const color = product.colors[colorIndex] ?? product.colors[0];
  const photos = color.images;
  const key = `${product.id}:${colorIndex}`;

  const rotY = useMotionValue(-22);
  const rotX = useMotionValue(0);
  const viewer = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const sources = useRef<HTMLDivElement>(null);
  const auto = useRef<AnimationPlaybackControlsWithThen | null>(null);
  const tookOver = useRef(false);
  const drag = useRef<{ x: number; y: number; ry: number; rx: number; lastX: number; lastT: number; v: number } | null>(null);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [active, setActive] = useState(true);
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const ready = readyKey === key;

  const stopAuto = () => {
    tookOver.current = true;
    auto.current?.stop();
    auto.current = null;
  };

  // Only animate while the viewer is on screen and the tab is visible.
  useEffect(() => {
    const el = viewer.current;
    if (!el) return;
    let inView = true;
    const sync = () => setActive(inView && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Build the 3D model for this colour (and rebuild when the colour changes).
  useEffect(() => {
    const host = stage.current;
    const src = sources.current;
    if (!host || !src || failed) return;
    let cancelled = false;
    let instance: Viewer | null = null;
    let raf = 0;
    const cleanups: Array<() => void> = [];

    const draw = () => {
      raf = 0;
      instance?.render(rotY.get(), rotX.get());
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    (async () => {
      try {
        const urls = product.colors[colorIndex]?.images;
        const [front, back] = urls?.length
          ? await Promise.all([rasterizePhoto(urls[0]), rasterizePhoto(urls[1] ?? urls[0])])
          : await Promise.all(Array.from(src.querySelectorAll("svg")).map(rasterizeSvg));
        if (cancelled) return;
        const built = await createViewer(host, front, back, { onContextLost: () => setFailed(true) });
        if (cancelled) {
          built.dispose();
          return;
        }
        instance = built;
        built.render(rotY.get(), rotX.get());
        cleanups.push(rotY.on("change", schedule), rotX.on("change", schedule));
        const ro = new ResizeObserver(() => built.resize());
        ro.observe(host);
        cleanups.push(() => ro.disconnect());
        setReadyKey(key);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((fn) => fn());
      instance?.dispose();
      instance = null;
    };
  }, [product, colorIndex, key, failed, rotX, rotY]);

  // Gentle idle sway until the shopper takes over (skipped for reduced motion).
  useEffect(() => {
    if (reduce || !active || tookOver.current) return;
    auto.current = animate(rotY, [-24, 24], { duration: 5.5, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" });
    return () => {
      auto.current?.stop();
      auto.current = null;
    };
  }, [reduce, active, rotY]);

  const spinTo = (deg: number) => {
    stopAuto();
    setTouched(true);
    animate(rotY, deg, SPRING);
    animate(rotX, 0, SPRING);
  };
  const nearest = (base: number) => Math.round((rotY.get() - base) / 360) * 360 + base;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    stopAuto();
    setTouched(true);
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ry: rotY.get(), rx: rotX.get(), lastX: e.clientX, lastT: performance.now(), v: 0 };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    rotY.set(d.ry + (e.clientX - d.x) * 0.6);
    if (e.pointerType === "mouse") rotX.set(clamp(d.rx - (e.clientY - d.y) * 0.25, -18, 18));
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.v = ((e.clientX - d.lastX) * 0.6) / dt; // deg per ms
    d.lastX = e.clientX;
    d.lastT = now;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d) return;
    animate(rotY, rotY.get() + clamp(d.v, -2, 2) * 380, { duration: 1.1, ease: [0.16, 1, 0.3, 1] });
    animate(rotX, 0, SPRING);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      spinTo(rotY.get() - 30);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      spinTo(rotY.get() + 30);
    }
  };

  const btn =
    "inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong px-4 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors hover:border-crimson hover:bg-crimson hover:text-white";

  return (
    <div>
      <div
        ref={viewer}
        role="img"
        tabIndex={0}
        aria-label={`Interactive 3D view of ${product.name} in ${color.name}. Drag, or use the left and right arrow keys, to rotate.`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        className={cn(
          "art-bg chamfer relative aspect-[4/5] w-full select-none overflow-hidden outline-offset-4 [touch-action:pan-y]",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ maxWidth: "min(100%, calc(76svh * 0.8))", marginInline: "auto" }}
      >
        {/* soft floor shadow */}
        <div
          aria-hidden="true"
          className="absolute bottom-[4%] left-1/2 h-[8%] w-[60%] -translate-x-1/2"
          style={{ background: "radial-gradient(closest-side, rgb(0 0 0 / 0.32), transparent)" }}
        />

        {failed ? (
          <SlabStage product={product} colorIndex={colorIndex} rotY={rotY} rotX={rotX} />
        ) : (
          <>
            {/* the WebGL canvas is added here */}
            <div ref={stage} aria-hidden="true" className="absolute inset-0" />
            {/* the flat picture, shown instantly while the 3D model is built */}
            {!ready && (
              <div aria-hidden="true" className="absolute inset-0 scale-[0.88]">
                <ProductCutout product={product} colorIndex={colorIndex} view={0} priority sizes="(min-width: 1024px) 40vw, 90vw" />
              </div>
            )}
          </>
        )}

        {/* artwork the 3D model is built from (never shown) */}
        {!photos?.length && (
          <div ref={sources} hidden aria-hidden="true">
            <GarmentArt type={product.garment} color={color.hex} front={product.art.front} back={product.art.back} text={product.art.text} view="front" floor={false} />
            <GarmentArt type={product.garment} color={color.hex} front={product.art.front} back={product.art.back} text={product.art.text} view="back" floor={false} />
          </div>
        )}
        {!!photos?.length && <div ref={sources} hidden aria-hidden="true" />}

        <p
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-[12px] tracking-[0.08em] text-white transition-opacity duration-700",
            touched ? "opacity-0" : "opacity-100",
          )}
        >
          <ArrowsLeftRightIcon size={16} /> Drag to rotate 360°
        </p>
      </div>

      <div role="group" aria-label="3D view controls" className="mx-auto mt-3 flex flex-wrap items-center gap-2" style={{ maxWidth: "min(100%, calc(76svh * 0.8))" }}>
        <button type="button" className={btn} aria-label="Rotate left" onClick={() => spinTo(rotY.get() - 45)}>
          ←
        </button>
        <button type="button" className={btn} aria-label="Rotate right" onClick={() => spinTo(rotY.get() + 45)}>
          →
        </button>
        <button type="button" className={btn} onClick={() => spinTo(nearest(0))}>
          Front
        </button>
        <button type="button" className={btn} onClick={() => spinTo(nearest(38))}>
          Angle
        </button>
        <button type="button" className={btn} onClick={() => spinTo(nearest(180))}>
          Back
        </button>
      </div>
    </div>
  );
}
