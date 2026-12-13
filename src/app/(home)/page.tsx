import { brand } from "@/config/brand";
import { DropBanner, SaleBanner } from "@/components/home/Banners";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { NewCollection } from "@/components/home/Collection";
import { Rail } from "@/components/home/Rail";
import { Lookbook, SocialGrid, Testimonials, ValueProps } from "@/components/home/Sections";
import { LandingHero } from "@/components/landing/LandingHero";
import { QuoteBand } from "@/components/landing/QuoteBand";
import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/Bits";
import { TextLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/motion";
import { seedReviews } from "@/data/reviews";
import { bestsellers, getAllProducts, getProduct, newArrivals, productsByCollection } from "@/lib/catalog";

const COLLECTION = "arctic-01";

export default function Home() {
  const hero = getProduct(brand.landing.productSlug) ?? getAllProducts()[0];
  // The badge shows the real average of the bundled (placeholder) reviews, not a made-up number.
  const rating = brand.showSeedReviews && seedReviews.length ? seedReviews.reduce((s, r) => s + r.rating, 0) / seedReviews.length : null;

  const collection = productsByCollection(COLLECTION);
  const arrivals = newArrivals(8, { excludeCollection: COLLECTION });
  const best = bestsellers(4).filter((p) => p.collection !== COLLECTION).slice(0, 4);

  return (
    <>
      <LandingHero product={hero} rating={rating} />

      <div id="collection" className="scroll-mt-16">
        <NewCollection products={collection} />
      </div>

      <QuoteBand />

      <section aria-labelledby="arrivals-title" className="container-x pt-8 sm:pt-12">
        <Reveal>
          <SectionHeading
            eyebrow="Fresh off the line"
            title={<span id="arrivals-title">New arrivals</span>}
            action={<TextLink href="/shop?sort=newest">View all</TextLink>}
          />
        </Reveal>
        <div className="mt-10">
          <Rail
            label="New arrivals"
            items={arrivals.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 2} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 42vw, 68vw" />
            ))}
          />
        </div>
      </section>

      <section aria-labelledby="shop-by-title" className="container-x py-20 sm:py-28">
        <Reveal>
          <SectionHeading eyebrow="Browse" title={<span id="shop-by-title">Shop by category</span>} className="mb-10" />
        </Reveal>
        <CategoryGrid />
      </section>

      <DropBanner />

      <section aria-labelledby="best-title" className="container-x py-20 sm:py-28">
        <Reveal>
          <SectionHeading
            eyebrow="Most wanted"
            title={<span id="best-title">Bestsellers</span>}
            action={<TextLink href="/shop">Shop all</TextLink>}
          />
        </Reveal>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {best.map((p, i) => (
            <li key={p.id}>
              <Reveal delay={(i % 4) * 0.07}>
                <ProductCard product={p} sizes="(min-width: 1024px) 24vw, 48vw" />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <SaleBanner />
      <Lookbook />
      <ValueProps />
      <Testimonials />
      <SocialGrid />
    </>
  );
}
