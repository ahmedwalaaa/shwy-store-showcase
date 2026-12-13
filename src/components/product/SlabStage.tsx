"use client";

import { m, type MotionValue } from "framer-motion";
import { memo } from "react";
import type { Product } from "@/data/types";
import { cn, shade } from "@/lib/utils";
import { GarmentArt } from "../art/GarmentArt";
import { ProductCutout } from "../art/ProductCutout";

/**
 * FALLBACK ONLY — used when a device can't run WebGL. A thin CSS-3D slab: the front
 * and back views are the two faces, with a few dark silhouette slices between them.
 * The main viewer is the WebGL one in `inflate3d.ts`.
 */
const Slices = memo(function Slices({ product, colorIndex, layers, step }: { product: Product; colorIndex: number; layers: number; step: number }) {
  const color = product.colors[colorIndex] ?? product.colors[0];
  const photo = !!color.images?.length;
  const half = Math.floor(layers / 2);
  return (
    <>
      {Array.from({ length: layers }).map((_, i) => {
        const k = i - half;
        const scale = 1 - Math.pow(Math.abs(k) / Math.max(1, half), 2) * 0.03;
        return (
          <div
            key={i}
            aria-hidden="true"
            className={cn("absolute inset-0", photo && "brightness-[0.46] saturate-[0.9]")}
            style={{ transform: `translateZ(${k * step}px) scale(${scale})` }}
          >
            {photo ? (
              <ProductCutout product={product} colorIndex={colorIndex} view={0} sizes="(min-width: 1024px) 40vw, 90vw" />
            ) : (
              <GarmentArt type={product.garment} color={shade(color.hex, -0.55)} view="front" floor={false} />
            )}
          </div>
        );
      })}
    </>
  );
});

export function SlabStage({ product, colorIndex, rotY, rotX }: { product: Product; colorIndex: number; rotY: MotionValue<number>; rotX: MotionValue<number> }) {
  const color = product.colors[colorIndex] ?? product.colors[0];
  const layers = color.images?.length ? 3 : 9;
  const step = 4;
  const faceZ = Math.floor(layers / 2) * step + 2;
  return (
    <div className="absolute inset-0" style={{ perspective: 1500 }}>
      <m.div className="absolute inset-0" style={{ rotateY: rotY, rotateX: rotX, scale: 0.86, transformStyle: "preserve-3d" }}>
        <Slices product={product} colorIndex={colorIndex} layers={layers} step={step} />
        <div aria-hidden="true" className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: `translateZ(${faceZ}px)` }}>
          <ProductCutout product={product} colorIndex={colorIndex} view={0} sizes="(min-width: 1024px) 40vw, 90vw" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: `rotateY(180deg) translateZ(${faceZ}px)` }}>
          <ProductCutout product={product} colorIndex={colorIndex} view={1} sizes="(min-width: 1024px) 40vw, 90vw" />
        </div>
      </m.div>
    </div>
  );
}
