"use client";

import { AnimatePresence, m } from "framer-motion";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { categories } from "@/data/products";
import type { Product } from "@/data/types";
import { getAllProducts, getCategory } from "@/lib/catalog";
import {
  SORTS,
  activeFilterCount,
  applyFilters,
  filterOptions,
  filtersToParams,
  parseFilters,
  type ShopFilters,
  type SortKey,
} from "@/lib/shop";
import { cn, formatPrice, pluralize } from "@/lib/utils";
import { ProductCard } from "../product/ProductCard";
import { Button, IconButton } from "../ui/Button";
import { CaretDownIcon, CloseIcon, FilterIcon, TruckIcon } from "../ui/icons";
import { EASE, Overlay } from "../ui/Overlay";
import { FilterPanel } from "./FilterPanel";

const PAGE = 12;

function PromoTile() {
  return (
    <div className="flex aspect-[4/5] flex-col justify-between bg-accent p-5 text-on-accent sm:p-7">
      <TruckIcon size={32} />
      <div>
        <p className="display text-[clamp(2rem,4vw,3.25rem)]">Free shipping {formatPrice(brand.shipping.freeThreshold)}+</p>
        <p className="mt-2 text-[14px]">Plus {brand.shipping.returnWindowDays}-day returns on every order.</p>
        <Link href="/shipping-returns" className="label mt-4 inline-block min-h-11 border-b border-current pt-3 font-semibold">
          Details
        </Link>
      </div>
    </div>
  );
}

export function ShopClient() {
  const sp = useSearchParams();
  const pathname = usePathname();
  const filters = useMemo(() => parseFilters(new URLSearchParams(sp.toString())), [sp]);
  const all = useMemo(() => getAllProducts(), []);
  const options = useMemo(() => filterOptions(all), [all]);
  const results = useMemo(() => applyFilters(all, filters), [all, filters]);
  const [drawer, setDrawer] = useState(false);

  // Page size resets whenever the filter signature changes.
  const sig = sp.toString();
  const [page, setPage] = useState({ sig, size: PAGE });
  const size = page.sig === sig ? page.size : PAGE;

  const update = useCallback(
    (patch: Partial<ShopFilters>) => {
      const qs = filtersToParams({ ...filters, ...patch }).toString();
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    },
    [filters, pathname],
  );

  const count = activeFilterCount(filters);
  const cat = filters.categories.length === 1 ? getCategory(filters.categories[0]) : undefined;
  const title = filters.q ? `“${filters.q}”` : cat ? cat.label : filters.sale ? "Sale" : filters.isNew ? "New arrivals" : "All products";
  const eyebrow = filters.q ? "Search results" : cat ? cat.blurb : filters.sale ? "Last season, reduced" : "Shop";

  const chips: { label: string; remove: () => void }[] = [
    ...filters.categories.map((c) => ({ label: getCategory(c)?.label ?? c, remove: () => update({ categories: filters.categories.filter((x) => x !== c) }) })),
    ...filters.sizes.map((s) => ({ label: `Size ${s}`, remove: () => update({ sizes: filters.sizes.filter((x) => x !== s) }) })),
    ...filters.colors.map((c) => ({ label: c, remove: () => update({ colors: filters.colors.filter((x) => x !== c) }) })),
    ...(filters.price ? [{ label: "Price", remove: () => update({ price: null }) }] : []),
    ...(filters.sale ? [{ label: "On sale", remove: () => update({ sale: false }) }] : []),
    ...(filters.isNew ? [{ label: "New", remove: () => update({ isNew: false }) }] : []),
    ...(filters.inStock ? [{ label: "In stock", remove: () => update({ inStock: false }) }] : []),
  ];

  const clearAll = () => update({ categories: [], sizes: [], colors: [], price: null, sale: false, isNew: false, inStock: false, q: "" });

  const shown = results.slice(0, size);
  type Item = { key: string; node: ReactNode };
  const items: Item[] = shown.map((p: Product, i) => ({
    key: p.id,
    node: <ProductCard product={p} priority={i < 3} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" />,
  }));
  if (!filters.q && shown.length >= 8) items.splice(5, 0, { key: "promo", node: <PromoTile /> });

  return (
    <>
      <header className="border-b border-line">
        <div className="container-x pb-10 pt-12 sm:pb-14 sm:pt-16">
          <p className="label fade-up mb-4 text-muted">{eyebrow}</p>
          <h1 className="display fade-up text-[clamp(3rem,10vw,8rem)]" style={{ "--d": "70ms" } as React.CSSProperties}>
            {title}
          </h1>
        </div>
        <nav aria-label="Categories" className="container-x no-scrollbar flex gap-2 overflow-x-auto pb-5">
          {[{ id: "", label: "All" }, ...categories].map((c) => {
            const active = c.id === "" ? filters.categories.length === 0 : filters.categories.length === 1 && filters.categories[0] === c.id;
            return (
              <button
                key={c.id || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => update({ categories: c.id ? [c.id as Product["category"]] : [] })}
                className={cn(
                  "relative min-h-11 shrink-0 overflow-hidden rounded-full border px-5 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors",
                  active ? "border-crimson text-white" : "border-line-strong hover:border-fg",
                )}
              >
                {active && (
                  <m.span
                    layoutId="category-pill"
                    aria-hidden="true"
                    className="absolute inset-0 bg-crimson"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{c.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <div className="container-x py-8 lg:grid lg:grid-cols-[250px_1fr] lg:gap-12 lg:py-10">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="label">Filters {count > 0 && <span className="text-muted">({count})</span>}</h2>
              {count > 0 && (
                <button type="button" onClick={clearAll} className="min-h-9 text-[13px] text-muted underline underline-offset-4 hover:text-fg">
                  Clear all
                </button>
              )}
            </div>
            <FilterPanel filters={filters} options={options} update={update} />
          </div>
        </aside>

        <section aria-label="Products">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[14px] text-muted" role="status" aria-live="polite">
              {pluralize(results.length, "product")}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setDrawer(true)}>
                <FilterIcon size={18} /> Filters{count > 0 ? ` (${count})` : ""}
              </Button>
              <div className="relative">
                <label htmlFor="sort" className="sr-only">
                  Sort by
                </label>
                <select
                  id="sort"
                  value={filters.sort}
                  onChange={(e) => update({ sort: e.target.value as SortKey })}
                  className="min-h-11 cursor-pointer appearance-none border border-line-strong bg-transparent py-0 pl-4 pr-10 text-[14px] font-medium transition-colors hover:border-fg"
                >
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id} className="bg-elevated text-fg">
                      {s.label}
                    </option>
                  ))}
                </select>
                <CaretDownIcon size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {chips.length > 0 && (
            <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map((chip) => (
                <li key={chip.label}>
                  <button
                    type="button"
                    onClick={chip.remove}
                    aria-label={`Remove filter: ${chip.label}`}
                    className="flex min-h-9 items-center gap-2 bg-surface-2 px-3 text-[13px] font-medium transition-colors hover:bg-fg hover:text-bg"
                  >
                    {chip.label}
                    <CloseIcon size={12} weight="bold" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clearAll} className="min-h-9 px-2 text-[13px] text-muted underline underline-offset-4 hover:text-fg">
                  Clear all
                </button>
              </li>
            </ul>
          )}

          {results.length === 0 ? (
            <div className="flex flex-col items-start gap-5 border border-line px-6 py-16 sm:items-center sm:text-center">
              <p className="display text-5xl sm:text-6xl">Nothing here</p>
              <p className="max-w-md text-muted">
                No pieces match{filters.q ? ` “${filters.q}”` : " those filters"}. Loosen a filter or clear them all to see the full range.
              </p>
              <Button onClick={clearAll}>Clear filters</Button>
            </div>
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {items.map((it) => (
                    <m.li
                      key={it.key}
                      layout="position"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className={it.key === "promo" ? "col-span-1" : undefined}
                    >
                      {it.node}
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
              {results.length > size && (
                <div className="mt-14 flex flex-col items-center gap-3">
                  <p className="text-[13px] text-muted">
                    Showing {shown.length} of {results.length}
                  </p>
                  <Button variant="secondary" size="lg" onClick={() => setPage({ sig, size: size + PAGE })}>
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <Overlay open={drawer} onClose={() => setDrawer(false)} side="right" label="Filters">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="display text-3xl">Filters</h2>
          <IconButton label="Close filters" onClick={() => setDrawer(false)}>
            <CloseIcon size={22} />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          <FilterPanel filters={filters} options={options} update={update} />
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-2.5 border-t border-line px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          <Button variant="secondary" onClick={clearAll} disabled={count === 0}>
            Clear
          </Button>
          <Button onClick={() => setDrawer(false)}>Show {pluralize(results.length, "result")}</Button>
        </div>
      </Overlay>
    </>
  );
}

export function ShopSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading products">
      <div className="container-x pb-10 pt-12 sm:pt-16">
        <div className="skeleton mb-4 h-3 w-24" />
        <div className="skeleton h-24 w-2/3 max-w-2xl" />
      </div>
      <div className="container-x grid grid-cols-2 gap-3 py-8 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5]" />
            <div className="skeleton mt-4 h-4 w-3/4" />
            <div className="skeleton mt-2 h-3 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
