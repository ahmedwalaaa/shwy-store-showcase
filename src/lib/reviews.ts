"use client";

import { useMemo } from "react";
import { seedReviewsByProduct } from "@/data/reviews";
import type { Review } from "@/data/types";
import { useMyReviews } from "./stores";

export interface ReviewSummary {
  list: Review[];
  count: number;
  avg: number;
  /** Counts for 5,4,3,2,1 stars (in that order). */
  dist: number[];
  /** -1 (runs small) … 0 (true to size) … +1 (runs large); null if no fit data. */
  fit: number | null;
}

/** Seed reviews + reviews written in this browser, with aggregate stats. */
export function useProductReviews(productId: string): ReviewSummary {
  const mine = useMyReviews();
  return useMemo(() => {
    const list = [...mine.filter((r) => r.productId === productId), ...(seedReviewsByProduct[productId] ?? [])];
    const count = list.length;
    const avg = count ? list.reduce((s, r) => s + r.rating, 0) / count : 0;
    const dist = [5, 4, 3, 2, 1].map((star) => list.filter((r) => r.rating === star).length);
    const fits = list.filter((r) => r.fit).map((r) => (r.fit === "small" ? -1 : r.fit === "large" ? 1 : 0));
    const fit = fits.length ? fits.reduce<number>((a, b) => a + b, 0) / fits.length : null;
    return { list, count, avg, dist, fit };
  }, [mine, productId]);
}
