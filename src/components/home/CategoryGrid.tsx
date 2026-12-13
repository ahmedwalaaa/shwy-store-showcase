import Link from "next/link";
import { categories, productsByCategory } from "@/lib/catalog";
import { ProductMedia } from "../product/ProductMedia";
import { ArrowUpRightIcon } from "../ui/icons";
import { Reveal } from "../ui/motion";

export function CategoryGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {categories.map((c, i) => {
        const items = productsByCategory(c.id);
        const lead = items[0];
        if (!lead) return null;
        return (
          <li key={c.id}>
            <Reveal delay={(i % 3) * 0.08}>
              <Link href={`/shop?category=${c.id}`} className="group relative block aspect-[4/5] overflow-hidden bg-surface">
                <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.06]">
                  <ProductMedia product={lead} index={i % 2 === 0 ? 0 : 1} sizes="(min-width: 1024px) 32vw, 48vw" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-[#f2f0eb] sm:p-6">
                  <div>
                    <h3 className="display text-[clamp(1.75rem,4.4vw,3.5rem)]">{c.label}</h3>
                    <p className="label mt-1.5 opacity-80">
                      {items.length} {items.length === 1 ? "piece" : "pieces"}
                    </p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center border border-white/40 transition-all duration-500 ease-out-expo group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent sm:size-12">
                    <ArrowUpRightIcon size={20} className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                  </span>
                </div>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
