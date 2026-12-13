import Image from "next/image";
import type { Product } from "@/data/types";
import { cn } from "@/lib/utils";
import { GarmentArt, type ArtView } from "../art/GarmentArt";

const VIEWS: ArtView[] = ["front", "back", "detail", "mood"];
const VIEW_NAMES = ["Front", "Back", "Detail", "Lookbook"];

/** How many gallery images a colorway has (real photos if provided, else 4 art views). */
export function mediaCount(product: Product, colorIndex: number) {
  const imgs = product.colors[colorIndex]?.images;
  return imgs?.length ? imgs.length : VIEWS.length;
}

export function mediaLabel(product: Product, colorIndex: number, index: number) {
  const imgs = product.colors[colorIndex]?.images;
  return imgs?.length ? `View ${index + 1}` : VIEW_NAMES[index];
}

/**
 * One product image. Uses a real photo when the colorway has `images`,
 * otherwise renders the designed placeholder art. Fills its parent (4:5).
 */
export function ProductMedia({
  product,
  colorIndex = 0,
  index = 0,
  className,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  priority,
}: {
  product: Product;
  colorIndex?: number;
  index?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const color = product.colors[colorIndex] ?? product.colors[0];
  const src = color.images?.[index];

  return (
    <div className={cn("art-bg relative h-full w-full overflow-hidden", className)}>
      {src ? (
        <Image
          src={src}
          alt={`${product.name} in ${color.name}, ${mediaLabel(product, colorIndex, index).toLowerCase()}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <GarmentArt
          type={product.garment}
          color={color.hex}
          front={product.art.front}
          back={product.art.back}
          text={product.art.text}
          view={VIEWS[index] ?? "front"}
          title={product.name}
        />
      )}
    </div>
  );
}
