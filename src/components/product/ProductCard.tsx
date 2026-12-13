import Link from "next/link";
import type { Product } from "@/data/types";
import { discountPercent, isOnSale, isSoldOut, productSubtitle } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { Badge, Price } from "../ui/Bits";
import { ProductMedia } from "./ProductMedia";
import { WishlistButton } from "./WishlistButton";

/**
 * Catalog card: chamfered ice-blue image block, mono-type details underneath.
 * The hover swap (front → back) is pure CSS, so it costs nothing on touch devices.
 */
export function ProductCard({
  product,
  priority,
  sizes,
  className,
}: {
  product: Product;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const soldOut = isSoldOut(product);
  const sale = isOnSale(product);
  // Hover-swap to the back view only for real photos: the generated art would double every card's DOM.
  const hasSecond = (product.colors[0].images?.length ?? 0) > 1;
  const tag = product.tags.find((t) => t === "new" || t === "limited" || t === "bestseller");

  return (
    // content-visibility lets the browser skip painting cards that are off screen.
    <article className={cn("group relative [contain-intrinsic-size:auto_470px] [content-visibility:auto]", className)}>
      <div className="chamfer relative aspect-[4/5] overflow-hidden bg-surface">
        <Link
          href={`/product/${product.slug}`}
          aria-label={`${product.name}, ${soldOut ? "sold out" : "view product"}`}
          className="absolute inset-0 z-10 outline-offset-[-3px]"
        />
        <div className="absolute inset-0 transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.05]">
          <ProductMedia product={product} index={0} priority={priority} sizes={sizes} />
        </div>
        {hasSecond && (
          <div className="absolute inset-0 opacity-0 transition-[opacity,transform] duration-[700ms] ease-out-expo group-hover:scale-[1.05] group-hover:opacity-100 group-focus-within:opacity-100 max-md:hidden">
            <ProductMedia product={product} index={1} sizes={sizes} />
          </div>
        )}

        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
          {soldOut && <Badge kind="soldout" />}
          {!soldOut && sale && <Badge kind="sale" className="tabular-nums" />}
          {!soldOut && !sale && tag && <Badge kind={tag} className={tag === "bestseller" ? "max-sm:hidden" : undefined} />}
        </div>
        {sale && !soldOut && (
          <span className="label pointer-events-none absolute bottom-3 right-3 z-20 bg-accent px-2 py-1 font-medium text-on-accent">
            −{discountPercent(product)}%
          </span>
        )}

        <WishlistButton productId={product.id} name={product.name} className="absolute right-9 top-2 z-20 rounded-full max-sm:right-8" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 translate-y-full bg-bg/95 px-3 py-2.5 text-center text-fg transition-transform duration-500 ease-out-expo group-hover:translate-y-0 max-md:hidden">
          <span className="label">{soldOut ? "Sold out" : "View product"}</span>
        </div>
      </div>

      <div className="mt-3.5 space-y-1 font-mono text-[12px] uppercase leading-snug tracking-[0.05em]">
        <h3 className="font-semibold text-fg">
          <Link href={`/product/${product.slug}`} className="hover:underline hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <p className="text-muted">{productSubtitle(product)}</p>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5" aria-label="Available colours">
          {product.colors.map((c) => (
            <li key={c.name} className="inline-flex items-center gap-1.5 text-muted">
              <span aria-hidden="true" className="size-2.5 rounded-full border border-line-strong" style={{ backgroundColor: c.hex }} />
              {c.name}
            </li>
          ))}
        </ul>
        <p className="pt-0.5 text-[13px] font-semibold text-fg">
          <Price price={product.price} compareAt={product.compareAtPrice} />
        </p>
      </div>
    </article>
  );
}
