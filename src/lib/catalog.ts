import { categories, products } from "@/data/products";
import { seedReviewsByProduct } from "@/data/reviews";
import type { Category, Product } from "@/data/types";

export { categories };

export const getAllProducts = () => products;

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const getProductById = (id: string) => products.find((p) => p.id === id);

export const getCategory = (id: string) => categories.find((c) => c.id === id);

export const isOnSale = (p: Product) => p.compareAtPrice != null && p.compareAtPrice > p.price;

export const discountPercent = (p: Product) =>
  p.compareAtPrice ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;

export const isSoldOut = (p: Product) => p.sizes.every((s) => p.soldOutSizes?.includes(s));

export const byRank = (a: Product, b: Product) => a.rank - b.rank;

const GARMENT_SUBTITLE: Record<Product["garment"], string> = {
  tee: "Heavyweight tee",
  longsleeve: "Heavyweight long sleeve",
  hoodie: "Brushed fleece hoodie",
  crewneck: "Fleece crewneck",
  jacket: "Technical shell jacket",
  puffer: "Puffer jacket",
  cargo: "Utility cargo pant",
  sweatpant: "Fleece sweatpant",
  shorts: "Short",
  cap: "Cap",
  beanie: "Rib-knit beanie",
  sling: "Crossbody sling bag",
  tote: "Canvas tote bag",
};

/** The short type line under a product name on cards. */
export const productSubtitle = (p: Product) => p.subtitle ?? GARMENT_SUBTITLE[p.garment];

export const productsByCollection = (collection: string) =>
  products.filter((p) => p.collection === collection).sort(byRank);

export const productsByCategory = (category: Category) =>
  products.filter((p) => p.category === category).sort(byRank);

export const newArrivals = (n = 8, opts: { excludeCollection?: string } = {}) =>
  products
    .filter((p) => !opts.excludeCollection || p.collection !== opts.excludeCollection)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.rank - b.rank)
    .slice(0, n);

export const bestsellers = (n = 4) => {
  const picks = products.filter((p) => p.tags.includes("bestseller")).sort(byRank);
  const rest = products.filter((p) => !p.tags.includes("bestseller")).sort(byRank);
  return [...picks, ...rest].slice(0, n);
};

/** Average rating from the bundled seed reviews (server-safe). */
export function ratingSummary(productId: string) {
  const list = seedReviewsByProduct[productId] ?? [];
  if (!list.length) return { avg: 0, count: 0 };
  const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
  return { avg, count: list.length };
}

/** Closest products by garment, category, tags and price band. */
export function getRelated(product: Product, n = 4): Product[] {
  return products
    .filter((p) => p.id !== product.id)
    .map((p) => {
      let score = 0;
      if (p.category === product.category) score += 3;
      if (p.garment === product.garment) score += 2;
      score += p.tags.filter((t) => product.tags.includes(t)).length;
      if (Math.abs(p.price - product.price) / product.price < 0.3) score += 1;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || a.p.rank - b.p.rank)
    .slice(0, n)
    .map((x) => x.p);
}

/** Complementary picks from other categories (used in the cart upsell). */
export function completeTheLook(items: Product[], n = 2): Product[] {
  const have = new Set(items.map((p) => p.category));
  const ids = new Set(items.map((p) => p.id));
  const pool = products.filter((p) => !ids.has(p.id) && !isSoldOut(p));
  const fresh = pool.filter((p) => !have.has(p.category)).sort(byRank);
  const rest = pool.filter((p) => have.has(p.category)).sort(byRank);
  return [...fresh, ...rest].slice(0, n);
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9\s]/g, " ");

export function searchProducts(query: string, limit = 24): Product[] {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored: { p: Product; score: number }[] = [];
  for (const p of products) {
    const name = norm(p.name);
    const cat = norm(getCategory(p.category)?.label ?? "");
    const rest = norm([p.garment, p.blurb, p.tags.join(" "), p.colors.map((c) => c.name).join(" "), p.fit].join(" "));
    let score = 0;
    let ok = true;
    for (const t of terms) {
      if (name.includes(t)) score += name.startsWith(t) ? 6 : 4;
      else if (cat.includes(t)) score += 3;
      else if (rest.includes(t)) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (ok) scored.push({ p, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.p.rank - b.p.rank).slice(0, limit).map((s) => s.p);
}
