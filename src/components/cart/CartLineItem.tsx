"use client";

import Link from "next/link";
import type { CartLine } from "@/lib/cart";
import { cartActions, toast, ui } from "@/lib/stores";
import { Price } from "../ui/Bits";
import { TrashIcon } from "../ui/icons";
import { QuantityStepper } from "../ui/Quantity";
import { ProductMedia } from "../product/ProductMedia";

export function CartLineItem({ line, closeOnNavigate }: { line: CartLine; closeOnNavigate?: boolean }) {
  const { product, color, size, qty } = line;
  const href = `/product/${product.slug}`;
  const onNavigate = closeOnNavigate ? () => ui.closeAll() : undefined;

  const remove = () => {
    cartActions.remove(line.key);
    toast(`${product.name} removed`, "info", 4000, {
      label: "Undo",
      onClick: () => cartActions.add({ productId: product.id, color: color.name, size, qty }),
    });
  };

  return (
    <li className="flex gap-4 py-5">
      <Link href={href} onClick={onNavigate} className="relative block aspect-[4/5] w-24 shrink-0 overflow-hidden bg-surface sm:w-28" tabIndex={-1} aria-hidden="true">
        <ProductMedia product={product} colorIndex={line.colorIndex} index={0} sizes="112px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold leading-snug">
              <Link href={href} onClick={onNavigate} className="hover:underline hover:underline-offset-4">
                {product.name}
              </Link>
            </h3>
            <p className="mt-1 text-[13px] text-muted">
              {color.name}
              {size !== "OS" && <> · {size}</>}
            </p>
          </div>
          <Price price={product.price * qty} className="text-[15px] font-semibold" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QuantityStepper value={qty} onChange={(n) => cartActions.setQty(line.key, n)} label={`${product.name} quantity`} />
          <button
            type="button"
            onClick={remove}
            aria-label={`Remove ${product.name} from bag`}
            className="flex size-11 items-center justify-center text-muted transition-colors hover:text-fg"
          >
            <TrashIcon size={19} />
          </button>
        </div>
      </div>
    </li>
  );
}
