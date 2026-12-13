/**
 * PLACEHOLDER SIZE CHARTS — garment measurements in inches.
 * Replace with your real spec sheet. The size guide page, product-page size
 * modal and "find my size" tool all read from here.
 */
import type { SizeSet } from "./types";

export const TOPS = [
  { size: "XS", chest: 40, length: 26, shoulder: 19, sleeve: 8.5 },
  { size: "S", chest: 42, length: 26.5, shoulder: 20, sleeve: 9 },
  { size: "M", chest: 44, length: 27.5, shoulder: 21, sleeve: 9.5 },
  { size: "L", chest: 46, length: 28.5, shoulder: 22, sleeve: 10 },
  { size: "XL", chest: 48, length: 29.5, shoulder: 23, sleeve: 10.5 },
  { size: "XXL", chest: 50, length: 30.5, shoulder: 24, sleeve: 11 },
] as const;

export const BOTTOMS = [
  { size: "28", waist: 28, hip: 42, inseam: 30, opening: 9, rise: 12 },
  { size: "30", waist: 30, hip: 44, inseam: 30, opening: 9.5, rise: 12.5 },
  { size: "32", waist: 32, hip: 46, inseam: 31, opening: 10, rise: 12.5 },
  { size: "34", waist: 34, hip: 48, inseam: 31, opening: 10.5, rise: 13 },
  { size: "36", waist: 36, hip: 50, inseam: 31.5, opening: 11, rise: 13.5 },
] as const;

export const HEADWEAR = [
  { item: "Dad cap", fits: "22 – 24.5 in", note: "Adjustable metal-buckle strap." },
  { item: "Five-panel cap", fits: "22 – 24.5 in", note: "Adjustable strap, structured crown." },
  { item: "Cuff beanie", fits: "21 – 24 in", note: "Stretch rib knit, one size fits most." },
];

export const FIT_NOTES = [
  { name: "Boxy", text: "Straight through the body with dropped shoulders and a slightly shorter length. True to size." },
  { name: "Oversized", text: "Extra room in the chest and sleeve. Size down one for a standard fit." },
  { name: "Relaxed", text: "Easy through the body without being baggy. True to size." },
  { name: "Regular", text: "Classic proportions. True to size." },
];

/** Which chart a product's size set belongs to. */
export const chartFor = (set: SizeSet) => (set === "tops" ? "tops" : set === "bottoms" ? "bottoms" : "headwear");

export const inToCm = (n: number) => Math.round(n * 2.54 * 2) / 2;
