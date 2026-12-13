/**
 * PLACEHOLDER REVIEWS — invented copy so the review UI has something to render.
 * Do NOT ship these to real customers. Before launch either:
 *   • set `showSeedReviews: false` in src/config/brand.ts, or
 *   • replace this file with reviews from your own customers / review provider.
 */
import { brand } from "@/config/brand";
import { products } from "./products";
import type { Category, Review } from "./types";

type Seed = Omit<Review, "id" | "productId" | "date" | "helpful"> & { for: Category[] | "all"; helpful?: number };

const POOL: Seed[] = [
  { for: "all", author: "Marcus T.", location: "Atlanta, GA", rating: 5, title: "Quality is unreal", body: "Feels like it costs double. The weight and stitching are exactly what I was hoping for. Already ordered a second colour.", verified: true, fit: "true" },
  { for: "all", author: "Jade L.", location: "Brooklyn, NY", rating: 5, title: "Instant favourite", body: "Wore it three days in a row. Holds its shape, looks even better after the first wash.", verified: true },
  { for: "all", author: "Dre W.", location: "Chicago, IL", rating: 4, title: "Great, shipping was slow", body: "Product is exactly as pictured and feels premium. Took a week to arrive, but worth the wait.", verified: true, fit: "true" },
  { for: "all", author: "Sofia R.", location: "Austin, TX", rating: 5, title: "Worth every dollar", body: "The details are what get me: clean seams, thick rib, no loose threads. Packaging was great too.", verified: true },
  { for: "all", author: "Kenji M.", location: "Seattle, WA", rating: 4, title: "Solid piece", body: "Good fabric, good cut. Wish there were a few more colours, but I'm happy with it.", verified: false, fit: "true" },
  { for: "all", author: "Amara O.", location: "Houston, TX", rating: 5, title: "Fits like a dream", body: "Sizing chart was spot on. Sits exactly how it does in the photos.", verified: true, fit: "true" },
  { for: "all", author: "Luca B.", location: "Miami, FL", rating: 3, title: "Good, not perfect", body: "Material is thick and the build is solid. Mine came a little wrinkled and the fit was bigger than I expected.", verified: true, fit: "large" },
  { for: ["tees", "hoodies", "outerwear"], author: "Tyrell J.", location: "Detroit, MI", rating: 5, title: "Heavyweight done right", body: "This is the weight I've been looking for. Doesn't cling, doesn't go see-through, and the shoulders sit right.", verified: true, fit: "true" },
  { for: ["tees", "hoodies", "outerwear"], author: "Nina P.", location: "Portland, OR", rating: 4, title: "Oversized in the best way", body: "Went one size down and it's still roomy. Fabric softens up nicely after a couple of washes.", verified: true, fit: "large" },
  { for: ["tees", "hoodies"], author: "Oliver S.", location: "Denver, CO", rating: 5, title: "Colour is perfect", body: "The wash on the dye is subtle and even. Looks way better in person than on screen.", verified: true },
  { for: ["tees", "hoodies"], author: "Hana K.", location: "San Diego, CA", rating: 4, title: "Boxy and cropped", body: "Cut is shorter than I'm used to but that's the look. Would size up if you want length.", verified: true, fit: "small" },
  { for: ["hoodies", "outerwear"], author: "Gabe N.", location: "Philadelphia, PA", rating: 5, title: "Warm without the bulk", body: "Wore it through a cold week and was comfortable the whole time. The hood holds its shape and the drawcord is flat, not floppy.", verified: true, fit: "true" },
  { for: ["hoodies"], author: "Priya D.", location: "Boston, MA", rating: 5, title: "Best hoodie I own", body: "Brushed inside is soft right out of the bag. Pocket is deep, cuffs grip well. No pilling after a month.", verified: true, fit: "large" },
  { for: ["bottoms"], author: "Jordan C.", location: "Los Angeles, CA", rating: 5, title: "Fit is exactly right", body: "Wide through the leg without being sloppy. The pockets actually hold things and the fabric has some structure.", verified: true, fit: "true" },
  { for: ["bottoms"], author: "Elias V.", location: "Phoenix, AZ", rating: 4, title: "Comfortable all day", body: "Good waist, thick fabric. Hem is a touch long on me but easy to cuff or cinch.", verified: true, fit: "true" },
  { for: ["bottoms"], author: "Rhea A.", location: "Nashville, TN", rating: 4, title: "Great shorts", body: "Light, loose and comfortable. Drawcord stays put. Ordered a second pair.", verified: false, fit: "true" },
  { for: ["outerwear"], author: "Isaac F.", location: "Minneapolis, MN", rating: 5, title: "Shell that actually works", body: "Light rain beaded right off and the lining feels great against bare arms. Clean snaps, no rattle.", verified: true, fit: "true" },
  { for: ["outerwear"], author: "Camille G.", location: "New Orleans, LA", rating: 4, title: "Looks sharp", body: "Sits boxy and short, which I like. The back print is bigger than I expected, in a good way.", verified: true, fit: "small" },
  { for: ["headwear"], author: "Theo H.", location: "Oakland, CA", rating: 5, title: "Perfect everyday cap", body: "Low profile, soft brim, strap is easy to adjust. Embroidery is neat and tight.", verified: true },
  { for: ["headwear"], author: "Mia Z.", location: "Salt Lake City, UT", rating: 4, title: "Good value", body: "Good quality for the price. Fits a little snug but loosens up with wear.", verified: true, fit: "small" },
  { for: ["accessories"], author: "Devon R.", location: "Queens, NY", rating: 5, title: "Carries more than it looks", body: "Fits my phone, wallet, keys and a small camera. The buckle is smooth and the strap doesn't dig in.", verified: true },
  { for: ["accessories"], author: "Leila Q.", location: "Sacramento, CA", rating: 4, title: "Sturdy and simple", body: "Zippers feel solid and the material is thick. Not a lot of internal organisation but that's fine.", verified: true },
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function build(): Review[] {
  if (!brand.showSeedReviews) return [];
  const out: Review[] = [];
  const base = new Date("2026-09-30T12:00:00Z").getTime();
  for (const p of products) {
    const pool = POOL.filter((s) => s.for === "all" || s.for.includes(p.category));
    const h = hash(p.id);
    const count = 4 + (h % 4); // 4–7 reviews per product
    for (let i = 0; i < Math.min(count, pool.length); i++) {
      const s = pool[(h + i * 5) % pool.length];
      const daysAgo = 4 + ((h >> 3) % 20) + i * (9 + ((h >> (i + 1)) % 11));
      const { for: _for, helpful, ...rest } = s;
      void _for;
      out.push({
        ...rest,
        id: `${p.id}-r${i}`,
        productId: p.id,
        date: new Date(base - daysAgo * 86_400_000).toISOString(),
        helpful: helpful ?? ((h >> (i + 2)) % 14),
      });
    }
  }
  return out;
}

export const seedReviews: Review[] = build();

export const seedReviewsByProduct: Record<string, Review[]> = seedReviews.reduce(
  (acc, r) => {
    (acc[r.productId] ||= []).push(r);
    return acc;
  },
  {} as Record<string, Review[]>,
);
