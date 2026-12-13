import { brand } from "@/config/brand";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const currencyFormatters = new Map<string, Intl.NumberFormat>();

export function formatPrice(amount: number, opts: { cents?: boolean } = {}) {
  const key = `${brand.currency.locale}-${brand.currency.code}-${opts.cents ? "c" : "w"}`;
  let fmt = currencyFormatters.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(brand.currency.locale, {
      style: "currency",
      currency: brand.currency.code,
      minimumFractionDigits: opts.cents ? 2 : 0,
      maximumFractionDigits: 2,
    });
    currencyFormatters.set(key, fmt);
  }
  // Whole-dollar prices read cleaner; show cents only when they exist.
  if (!opts.cents && !Number.isInteger(amount)) {
    return new Intl.NumberFormat(brand.currency.locale, {
      style: "currency",
      currency: brand.currency.code,
    }).format(amount);
  }
  return fmt.format(amount);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/* ── color helpers (used by the placeholder garment art) ─────────── */

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number) {
  const to = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

/** amt in -1..1 — negative darkens toward black, positive lightens toward white. */
export function shade(hex: string, amt: number) {
  const [r, g, b] = hexToRgb(hex);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  return rgbToHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
}

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Off-white on dark fabric, near-black on light fabric. */
export function printColor(fabricHex: string) {
  return luminance(fabricHex) > 0.32 ? "#0a0a0a" : "#f2f0eb";
}

export function formatDate(iso: string) {
  // UTC keeps server and client output identical (no hydration mismatch).
  return new Date(iso).toLocaleDateString(brand.currency.locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function pluralize(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}
