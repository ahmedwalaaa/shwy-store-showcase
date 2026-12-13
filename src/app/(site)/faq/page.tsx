import type { Metadata } from "next";
import { FaqClient } from "@/components/pages/FaqClient";
import { PageHero } from "@/components/ui/Bits";
import { faqs } from "@/data/faqs";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers on orders, shipping, returns, sizing, care and payments.",
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      <PageHero eyebrow="Help centre" title="FAQ" lead="Quick answers on orders, shipping, returns, sizing and care." />
      <FaqClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
