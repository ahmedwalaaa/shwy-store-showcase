import type { Category, Product } from "@/data/types";
import { categories } from "@/data/products";
import { isOnSale, isSoldOut, ratingSummary, searchProducts } from "./catalog";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "rating";

export const SORTS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];

export const PRICE_BUCKETS = [
  { id: "u50", label: "Under $50", min: 0, max: 50 },
  { id: "50-100", label: "$50 – $100", min: 50, max: 100 },
  { id: "100-150", label: "$100 – $150", min: 100, max: 150 },
  { id: "150p", label: "$150 and up", min: 150, max: Infinity },
] as const;

export interface ShopFilters {
  q: string;
  categories: Category[];
  sizes: string[];
  colors: string[];
  price: string | null;
  sale: boolean;
  isNew: boolean;
  inStock: boolean;
  sort: SortKey;
}

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
const CATEGORY_IDS = new Set<string>(categories.map((c) => c.id));

export function parseFilters(sp: URLSearchParams): ShopFilters {
  const sort = sp.get("sort") as SortKey | null;
  return {
    q: (sp.get("q") ?? "").trim().slice(0, 80),
    categories: list(sp.get("category")).filter((c): c is Category => CATEGORY_IDS.has(c)),
    sizes: list(sp.get("size")),
    colors: list(sp.get("color")),
    price: PRICE_BUCKETS.some((b) => b.id === sp.get("price")) ? sp.get("price") : null,
    sale: sp.get("sale") === "1",
    isNew: sp.get("new") === "1",
    inStock: sp.get("stock") === "1",
    sort: SORTS.some((s) => s.id === sort) ? (sort as SortKey) : "featured",
  };
}

export function filtersToParams(f: ShopFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.categories.length) p.set("category", f.categories.join(","));
  if (f.sizes.length) p.set("size", f.sizes.join(","));
  if (f.colors.length) p.set("color", f.colors.join(","));
  if (f.price) p.set("price", f.price);
  if (f.sale) p.set("sale", "1");
  if (f.isNew) p.set("new", "1");
  if (f.inStock) p.set("stock", "1");
  if (f.sort !== "featured") p.set("sort", f.sort);
  return p;
}

export function activeFilterCount(f: ShopFilters) {
  return f.categories.length + f.sizes.length + f.colors.length + (f.price ? 1 : 0) + (f.sale ? 1 : 0) + (f.isNew ? 1 : 0) + (f.inStock ? 1 : 0);
}

export function applyFilters(all: Product[], f: ShopFilters): Product[] {
  const searchIds = f.q ? new Set(searchProducts(f.q, 999).map((p) => p.id)) : null;
  const bucket = PRICE_BUCKETS.find((b) => b.id === f.price);

  const out = all.filter((p) => {
    if (searchIds && !searchIds.has(p.id)) return false;
    if (f.categories.length && !f.categories.includes(p.category)) return false;
    if (f.colors.length && !p.colors.some((c) => f.colors.includes(c.name))) return false;
    if (f.sizes.length && !f.sizes.some((s) => p.sizes.includes(s) && !p.soldOutSizes?.includes(s))) return false;
    if (bucket && !(p.price >= bucket.min && p.price < bucket.max)) return false;
    if (f.sale && !isOnSale(p)) return false;
    if (f.isNew && !p.tags.includes("new")) return false;
    if (f.inStock && isSoldOut(p)) return false;
    return true;
  });

  const sorted = [...out];
  switch (f.sort) {
    case "newest":
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      sorted.sort((a, b) => ratingSummary(b.id).avg - ratingSummary(a.id).avg || a.rank - b.rank);
      break;
    default:
      sorted.sort((a, b) => a.rank - b.rank);
  }
  return sorted;
}

/** Unique values used to build the filter UI. */
export function filterOptions(all: Product[]) {
  const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "OS"];
  const sizes = Array.from(new Set(all.flatMap((p) => p.sizes))).sort((a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b));
  const colorMap = new Map<string, string>();
  all.forEach((p) => p.colors.forEach((c) => colorMap.set(c.name, c.hex)));
  const colors = Array.from(colorMap, ([name, hex]) => ({ name, hex }));
  return { sizes, colors };
}
