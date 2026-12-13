import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopClient, ShopSkeleton } from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse the full range — heavyweight tees, hoodies, cargos, outerwear, headwear and accessories.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopClient />
    </Suspense>
  );
}
