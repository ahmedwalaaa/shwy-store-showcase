import type { Metadata } from "next";
import { SizeGuideClient } from "@/components/pages/SizeGuideClient";
import { PageHero } from "@/components/ui/Bits";

export const metadata: Metadata = {
  title: "Size guide",
  description: "Size charts, fit notes and a size finder for tops, bottoms and headwear.",
};

export default function SizeGuidePage() {
  return (
    <>
      <PageHero eyebrow="Fit & measurements" title="Size guide" lead="Find the right size. Charts show garment measurements, and the finder suggests where to start." />
      <SizeGuideClient />
    </>
  );
}
