"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/data/types";
import { cn } from "@/lib/utils";
import { m } from "framer-motion";
import { CaretLeftIcon, CaretRightIcon, CloseIcon, CubeIcon, ImagesIcon, ZoomIcon } from "../ui/icons";
import { Product3D } from "./Product3D";
import { IconButton } from "../ui/Button";
import { Overlay } from "../ui/Overlay";
import { ProductMedia, mediaCount, mediaLabel } from "./ProductMedia";

function Lightbox({
  product,
  colorIndex,
  index,
  setIndex,
  onClose,
}: {
  product: Product;
  colorIndex: number;
  index: number;
  setIndex: (i: number) => void;
  onClose: () => void;
}) {
  const n = mediaCount(product, colorIndex);
  const go = useCallback((d: number) => setIndex((index + d + n) % n), [index, n, setIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <div className="flex max-h-[90dvh] flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <p className="label" aria-live="polite">
          {product.name} â€” {mediaLabel(product, colorIndex, index)} <span className="text-muted">({index + 1}/{n})</span>
        </p>
        <IconButton label="Close image viewer" onClick={onClose}>
          <CloseIcon size={22} />
        </IconButton>
      </div>
      <div className="relative min-h-0 flex-1 bg-surface p-2 sm:p-4">
        <div className="mx-auto aspect-[4/5] h-[min(68dvh,720px)] max-w-full">
          <ProductMedia product={product} colorIndex={colorIndex} index={index} sizes="(min-width: 768px) 600px, 92vw" priority />
        </div>
        {n > 1 && (
          <>
            <IconButton label="Previous image" onClick={() => go(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-bg/90">
              <CaretLeftIcon size={22} />
            </IconButton>
            <IconButton label="Next image" onClick={() => go(1)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-bg/90">
              <CaretRightIcon size={22} />
            </IconButton>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Desktop: a 2-up grid of every view. Mobile: native scroll-snap carousel with dots.
 * Both are plain CSS scrolling, so swiping is instant on any device.
 */
function PhotoGallery({ product, colorIndex }: { product: Product; colorIndex: number }) {
  const n = mediaCount(product, colorIndex);
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    setActive((cur) => (cur === i ? cur : i));
  };

  const goTo = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: "smooth" });

  return (
    <div className="relative">
      <ul
        key={`${product.id}-${colorIndex}`}
        ref={track}
        onScroll={onScroll}
        aria-label={`${product.name} images`}
        className="no-scrollbar fade-in flex snap-x snap-mandatory overflow-x-auto md:grid md:grid-cols-2 md:gap-2 md:overflow-visible"
        style={{ animationDuration: "0.5s" }}
      >
        {Array.from({ length: n }).map((_, i) => (
          <li key={i} className="w-full shrink-0 snap-center md:w-auto">
            <button
              type="button"
              onClick={() => setZoom(i)}
              aria-label={`Open ${mediaLabel(product, colorIndex, i).toLowerCase()} image full screen`}
              className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden"
            >
              <ProductMedia
                product={product}
                colorIndex={colorIndex}
                index={i}
                priority={i < 2}
                sizes="(min-width: 1024px) 28vw, (min-width: 768px) 45vw, 100vw"
              />
              <span className="pointer-events-none absolute bottom-3 right-3 flex size-10 items-center justify-center bg-bg/90 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:hidden">
                <ZoomIcon size={20} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {n > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1 md:hidden" role="group" aria-label="Image navigation">
          {Array.from({ length: n }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show image ${i + 1} of ${n}`}
              aria-current={active === i}
              className="pointer-events-auto flex size-8 items-center justify-center"
            >
              <span className={cn("block h-1.5 transition-all duration-300", active === i ? "w-6 bg-fg" : "w-1.5 bg-fg/40")} />
            </button>
          ))}
        </div>
      )}

      <Overlay open={zoom !== null} onClose={() => setZoom(null)} side="center" label={`${product.name} image viewer`} width="w-[min(96vw,820px)]">
        {zoom !== null && (
          <Lightbox product={product} colorIndex={colorIndex} index={zoom} setIndex={setZoom} onClose={() => setZoom(null)} />
        )}
      </Overlay>
    </div>
  );
}

/**
 * Product media: one interactive 3D image by default (drag to spin), with a toggle
 * to the flat photo gallery + full-screen zoom. Products that already have real
 * photos open on the photos first.
 */
export function Gallery({ product, colorIndex }: { product: Product; colorIndex: number }) {
  const hasPhotos = !!product.colors[colorIndex]?.images?.length;
  const [mode, setMode] = useState<"3d" | "photos">(hasPhotos ? "photos" : "3d");

  const tab = (active: boolean) =>
    cn(
      "relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full border px-5 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors",
      active ? "border-crimson text-white" : "border-line-strong hover:border-fg",
    );

  return (
    <div>
      <div role="group" aria-label="Choose a view" className="mb-3 flex gap-2">
        {(
          [
            { id: "3d", label: "3D view", Icon: CubeIcon },
            { id: "photos", label: "Photos", Icon: ImagesIcon },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)} className={tab(mode === id)}>
            {mode === id && (
              <m.span
                layoutId="gallery-mode"
                aria-hidden="true"
                className="absolute inset-0 bg-crimson"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <Icon size={18} /> {label}
            </span>
          </button>
        ))}
      </div>
      {mode === "3d" ? <Product3D product={product} colorIndex={colorIndex} /> : <PhotoGallery product={product} colorIndex={colorIndex} />}
    </div>
  );
}
