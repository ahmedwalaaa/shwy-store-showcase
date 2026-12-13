import Image from "next/image";
import type { Product } from "@/data/types";
import { cn } from "@/lib/utils";
import { GarmentArt, type ArtView } from "./GarmentArt";

const VIEWS: ArtView[] = ["front", "back", "detail", "mood"];

/**
 * A product on a transparent background (no card backdrop) — used for the hero
 * and feature card. Uses the colourway's real photo when provided (ideally a
 * transparent PNG/WebP cut-out), otherwise the generated placeholder art.
 */
export function ProductCutout({
  product,
  colorIndex = 0,
  view = 0,
  className,
  priority,
  sizes = "(min-width: 1024px) 40vw, 90vw",
}: {
  product: Product;
  colorIndex?: number;
  view?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const color = product.colors[colorIndex] ?? product.colors[0];
  const photo = color.images?.[view];
  if (photo) {
    return <Image src={photo} alt={`${product.name} in ${color.name}`} fill priority={priority} sizes={sizes} className={cn("object-contain", className)} />;
  }
  return (
    <GarmentArt
      type={product.garment}
      color={color.hex}
      front={product.art.front}
      back={product.art.back}
      text={product.art.text}
      view={VIEWS[view] ?? "front"}
      title={product.name}
      className={className}
    />
  );
}
