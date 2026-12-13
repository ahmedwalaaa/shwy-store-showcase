"use client";

import { brand } from "@/config/brand";
import type { CartItem, Order, Review } from "@/data/types";
import { createStore, useStore } from "./store";

const key = (name: string) => `${brand.storagePrefix}-${name}`;

/* ── Cart ─────────────────────────────────────────────────────────── */
export const MAX_QTY = 10;

export const lineKey = (i: Pick<CartItem, "productId" | "color" | "size">) =>
  `${i.productId}|${i.color}|${i.size}`;

export const cartStore = createStore<CartItem[]>([], { key: key("cart") });

export const cartActions = {
  add(item: CartItem) {
    cartStore.set((items) => {
      const k = lineKey(item);
      const found = items.find((i) => lineKey(i) === k);
      if (found) {
        return items.map((i) => (lineKey(i) === k ? { ...i, qty: Math.min(MAX_QTY, i.qty + item.qty) } : i));
      }
      return [...items, { ...item, qty: Math.min(MAX_QTY, item.qty) }];
    });
  },
  setQty(k: string, qty: number) {
    cartStore.set((items) =>
      qty <= 0
        ? items.filter((i) => lineKey(i) !== k)
        : items.map((i) => (lineKey(i) === k ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)),
    );
  },
  remove(k: string) {
    cartStore.set((items) => items.filter((i) => lineKey(i) !== k));
  },
  clear() {
    cartStore.set([]);
  },
};

/* ── Wishlist ─────────────────────────────────────────────────────── */
export const wishlistStore = createStore<string[]>([], { key: key("wishlist") });

export const wishlistActions = {
  toggle(id: string) {
    wishlistStore.set((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  },
  remove(id: string) {
    wishlistStore.set((ids) => ids.filter((x) => x !== id));
  },
};

/* ── UI (drawers / overlays) — not persisted ─────────────────────── */
export interface UiState {
  cart: boolean;
  search: boolean;
  menu: boolean;
}
export const uiStore = createStore<UiState>({ cart: false, search: false, menu: false });

export const ui = {
  open(name: keyof UiState) {
    uiStore.set({ cart: false, search: false, menu: false, [name]: true });
  },
  close(name: keyof UiState) {
    uiStore.set((s) => ({ ...s, [name]: false }));
  },
  closeAll() {
    uiStore.set({ cart: false, search: false, menu: false });
  },
};

/* ── Theme ────────────────────────────────────────────────────────── */
export type Theme = "dark" | "light";
export const THEME_KEY = key("theme");
export const themeStore = createStore<Theme>("dark", { key: THEME_KEY });

export const THEME_COLORS: Record<Theme, string> = { dark: "#3b5b73", light: "#e7f0f6" };

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  themeStore.set(theme);
}

/* ── Orders / reviews / newsletter ───────────────────────────────── */
export const orderStore = createStore<Order | null>(null, { key: key("last-order") });

export const reviewsStore = createStore<Review[]>([], { key: key("my-reviews") });
export const helpfulStore = createStore<string[]>([], { key: key("helpful") });

export const newsletterStore = createStore<string | null>(null, { key: key("newsletter") });

/* ── Toasts ───────────────────────────────────────────────────────── */
export interface Toast {
  id: number;
  message: string;
  kind: "info" | "success" | "error";
  action?: { label: string; onClick: () => void };
}
export const toastStore = createStore<Toast[]>([]);
let toastId = 0;

export function toast(message: string, kind: Toast["kind"] = "info", ms = 3600, action?: Toast["action"]) {
  const id = ++toastId;
  toastStore.set((list) => [...list.slice(-2), { id, message, kind, action }]);
  // Toasts with an action (e.g. "Undo") stay a little longer.
  window.setTimeout(() => toastStore.set((list) => list.filter((t) => t.id !== id)), action ? Math.max(ms, 6000) : ms);
}

export function dismissToast(id: number) {
  toastStore.set((list) => list.filter((t) => t.id !== id));
}

/* ── Hook re-exports ──────────────────────────────────────────────── */
export const useCartItems = () => useStore(cartStore);
export const useWishlist = () => useStore(wishlistStore);
export const useUi = () => useStore(uiStore);
export const useTheme = () => useStore(themeStore);
export const useLastOrder = () => useStore(orderStore);
export const useMyReviews = () => useStore(reviewsStore);
export const useHelpful = () => useStore(helpfulStore);
export const useNewsletter = () => useStore(newsletterStore);
export const useToasts = () => useStore(toastStore);
