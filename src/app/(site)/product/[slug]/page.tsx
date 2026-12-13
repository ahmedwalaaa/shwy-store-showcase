import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { Rail } from "@/components/home/Rail";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductView } from "@/components/product/ProductView";
import { Reviews } from "@/components/product/Reviews";
import { Breadcrumbs, SectionHeading } from "@/components/ui/Bits";
import { TextLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/motion";
import { getAllProducts, getCategory, getProduct, getRelated, isSoldOut } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: `${product.blurb} ${product.description}`.slice(0, 200),
    openGraph: { title: `${product.name} — ${brand.name}`, description: product.blurb },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const related = getRelated(product, 8);

  // Structured data for search engines. (aggregateRating is intentionally omitted:
  // the bundled reviews are placeholders. Add it once you have real reviews.)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: brand.name },
    category: category?.label,
    color: product.colors.map((c) => c.name).join(", "),
    offers: {
      "@type": "Offer",
      priceCurrency: brand.currency.code,
      price: product.price,
      availability: isSoldOut(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: `${brand.url}/product/${product.slug}`,
    },
  };

  return (
    <>
      <div className="container-x pt-5">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            ...(category ? [{ label: category.label, href: `/shop?category=${category.id}` }] : []),
            { label: product.name },
          ]}
        />
      </div>

      <ProductView key={product.id} product={product} />
      <Reviews key={`rev-${product.id}`} product={product} />

      <section aria-labelledby="related-title" className="container-x py-16 sm:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="Complete the look"
            title={<span id="related-title">You may also like</span>}
            action={<TextLink href={`/shop${category ? `?category=${category.id}` : ""}`}>Shop {category?.label ?? "all"}</TextLink>}
          />
        </Reveal>
        <div className="mt-10">
          <Rail
            label="Related products"
            items={related.map((p) => (
              <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 42vw, 68vw" />
            ))}
          />
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
