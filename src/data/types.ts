export type Category =
  | "tees"
  | "hoodies"
  | "bottoms"
  | "outerwear"
  | "headwear"
  | "accessories";

/** Which silhouette the placeholder art draws. Irrelevant once real photos are added. */
export type GarmentType =
  | "tee"
  | "longsleeve"
  | "hoodie"
  | "crewneck"
  | "jacket"
  | "puffer"
  | "cargo"
  | "sweatpant"
  | "shorts"
  | "cap"
  | "beanie"
  | "sling"
  | "tote";

/** Print styles the placeholder art can draw on the garment. */
export type GraphicStyle = "none" | "wordmark" | "mark" | "stack" | "big" | "stripe" | "grid";

export type Tag = "new" | "bestseller" | "limited" | "sale";

export type SizeSet = "tops" | "bottoms" | "onesize";

export interface ProductColor {
  name: string;
  /** Fabric color — drives both the swatch and the placeholder art. */
  hex: string;
  /**
   * REAL PHOTOS: add image paths for this colorway, in this order:
   * [front, back, detail, lifestyle]. Files live in /public/products/.
   * While empty, designed placeholder art is generated instead.
   */
  images?: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Short product-type line shown under the name on cards, e.g. "Reflective puffer jacket". */
  subtitle?: string;
  /** Groups products into a named collection, e.g. "arctic-01" (home page "New collection"). */
  collection?: string;
  category: Category;
  garment: GarmentType;
  /** Prices are in whole currency units (e.g. dollars). */
  price: number;
  compareAtPrice?: number;
  blurb: string;
  description: string;
  details: string[];
  materials: string;
  care: string[];
  fit: "Regular" | "Relaxed" | "Boxy" | "Oversized";
  fitNote: string;
  colors: ProductColor[];
  sizeSet: SizeSet;
  sizes: string[];
  soldOutSizes?: string[];
  lowStockSizes?: string[];
  tags: Tag[];
  /** Placeholder-art graphics. */
  art: { front: GraphicStyle; back: GraphicStyle; text: string[] };
  /** ISO date — drives "New Arrivals" ordering. */
  createdAt: string;
  /** Manual ordering weight for the "Featured" sort (lower = earlier). */
  rank: number;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  location?: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  /** "small" | "true" | "large" — how the item fits. */
  fit?: "small" | "true" | "large";
  helpful: number;
  /** Set on reviews written in this browser. */
  mine?: boolean;
}

export interface CartItem {
  productId: string;
  color: string;
  size: string;
  qty: number;
}

export interface OrderLine {
  productId: string;
  name: string;
  color: string;
  size: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  createdAt: string;
  email: string;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  shipping: number;
  shippingLabel: string;
  tax: number;
  total: number;
  address: string[];
}
