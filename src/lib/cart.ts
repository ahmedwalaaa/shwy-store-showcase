"use client";

import { useMemo } from "react";
import { brand } from "@/config/brand";
import type { Product, ProductColor } from "@/data/types";
import { getProductById } from "./catalog";
import { createStore, useStore } from "./store";
import { lineKey, useCartItems } from "./stores";

export interface CartLine {
  key: string;
  product: Product;
  color: ProductColor;
  colorIndex: number;
  size: string;
  qty: number;
  lineTotal: number;
}

/** Cart lines joined with catalog data. Unknown products are silently dropped. */
export function useCart() {
  const items = useCartItems();
  return useMemo(() => {
    const lines: CartLine[] = [];
    for (const item of items) {
      const product = getProductById(item.productId);
      if (!product) continue;
      const colorIndex = Math.max(0, product.colors.findIndex((c) => c.name === item.color));
      lines.push({
        key: lineKey(item),
        product,
        color: product.colors[colorIndex],
        colorIndex,
        size: item.size,
        qty: item.qty,
        lineTotal: product.price * item.qty,
      });
    }
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    return { lines, count, subtotal };
  }, [items]);
}

/* ── Discount codes ──────────────────────────────────────────────── */
export const discountStore = createStore<string | null>(null, { key: `${brand.storagePrefix}-discount` });
export const useDiscountCode = () => useStore(discountStore);

export function findDiscount(code: string | null | undefined) {
  if (!code) return undefined;
  const c = code.trim().toUpperCase();
  return brand.discountCodes.find((d) => d.code === c);
}

/* ── Totals ──────────────────────────────────────────────────────── */
export type ShippingMethod = "standard" | "express";

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeTotals({
  subtotal,
  code,
  method = "standard",
}: {
  subtotal: number;
  code?: string | null;
  method?: ShippingMethod;
}) {
  const discountDef = findDiscount(code);
  const discount = discountDef?.type === "percent" ? round2((subtotal * discountDef.value) / 100) : 0;
  const qualifiesFree = subtotal >= brand.shipping.freeThreshold || discountDef?.type === "shipping";
  const shipping =
    subtotal === 0 ? 0 : method === "express" ? brand.shipping.express.price : qualifiesFree ? 0 : brand.shipping.standard.price;
  const taxable = Math.max(0, subtotal - discount);
  const tax = round2(taxable * brand.taxRate);
  const total = round2(taxable + shipping + tax);
  return { subtotal, discount, discountDef, shipping, tax, total, qualifiesFree };
}

export function freeShippingProgress(subtotal: number) {
  const target = brand.shipping.freeThreshold;
  const remaining = Math.max(0, target - subtotal);
  return { target, remaining, pct: Math.min(100, (subtotal / target) * 100), reached: remaining === 0 && subtotal > 0 };
}
