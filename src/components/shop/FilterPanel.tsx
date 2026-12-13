"use client";

import { categories } from "@/data/products";
import type { Category } from "@/data/types";
import { productsByCategory } from "@/lib/catalog";
import { PRICE_BUCKETS, type ShopFilters } from "@/lib/shop";
import { cn } from "@/lib/utils";
import { Accordion } from "../ui/Accordion";
import { Checkbox } from "../ui/Fields";
import { CheckIcon } from "../ui/icons";

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function FilterPanel({
  filters,
  options,
  update,
}: {
  filters: ShopFilters;
  options: { sizes: string[]; colors: { name: string; hex: string }[] };
  update: (patch: Partial<ShopFilters>) => void;
}) {
  return (
    <Accordion
      defaultOpen={["category", "size", "colour", "price", "more"]}
      items={[
        {
          id: "category",
          title: "Category",
          content: (
            <ul className="-mt-1 text-fg">
              {categories.map((c) => (
                <li key={c.id}>
                  <Checkbox
                    className="w-full"
                    checked={filters.categories.includes(c.id as Category)}
                    onChange={() => update({ categories: toggle(filters.categories, c.id as Category) })}
                    label={
                      <span className="flex w-full items-baseline justify-between gap-6">
                        <span>{c.label}</span>
                        <span className="text-[13px] tabular-nums text-muted">{productsByCategory(c.id).length}</span>
                      </span>
                    }
                  />
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: "size",
          title: "Size",
          content: (
            <ul className="flex flex-wrap gap-2 text-fg">
              {options.sizes.map((s) => {
                const on = filters.sizes.includes(s);
                return (
                  <li key={s}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => update({ sizes: toggle(filters.sizes, s) })}
                      className={cn(
                        "min-h-11 min-w-12 border px-3 text-[14px] font-medium tabular-nums transition-colors",
                        on ? "border-crimson bg-crimson text-white" : "border-line-strong hover:border-fg",
                      )}
                    >
                      {s}
                    </button>
                  </li>
                );
              })}
            </ul>
          ),
        },
        {
          id: "colour",
          title: "Colour",
          content: (
            <ul className="flex flex-wrap gap-3 text-fg">
              {options.colors.map((c) => {
                const on = filters.colors.includes(c.name);
                return (
                  <li key={c.name}>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={c.name}
                      title={c.name}
                      onClick={() => update({ colors: toggle(filters.colors, c.name) })}
                      className={cn(
                        "relative flex size-11 items-center justify-center rounded-full border transition-all",
                        on ? "border-crimson" : "border-transparent hover:border-line-strong",
                      )}
                    >
                      <span className="flex size-7 items-center justify-center rounded-full border border-line-strong" style={{ backgroundColor: c.hex }}>
                        {on && <CheckIcon size={14} weight="bold" style={{ color: c.hex === "#141414" || c.hex === "#37383b" || c.hex === "#505156" ? "#f2f0eb" : "#0a0a0a" }} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ),
        },
        {
          id: "price",
          title: "Price",
          content: (
            <ul className="-mt-1 text-fg">
              {PRICE_BUCKETS.map((b) => (
                <li key={b.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
                    <span className="relative inline-flex size-5 shrink-0">
                      <input
                        type="radio"
                        name="price"
                        checked={filters.price === b.id}
                        onChange={() => update({ price: b.id })}
                        onClick={() => filters.price === b.id && update({ price: null })}
                        className="peer absolute inset-0 size-5 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface-2/50 transition-colors hover:border-fg checked:border-fg"
                      />
                      <span className="pointer-events-none absolute inset-[5px] rounded-full bg-fg opacity-0 transition-opacity peer-checked:opacity-100" />
                    </span>
                    {b.label}
                  </label>
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: "more",
          title: "Availability",
          content: (
            <ul className="-mt-1 text-fg">
              <li>
                <Checkbox checked={filters.isNew} onChange={() => update({ isNew: !filters.isNew })} label="New arrivals" />
              </li>
              <li>
                <Checkbox checked={filters.sale} onChange={() => update({ sale: !filters.sale })} label="On sale" />
              </li>
              <li>
                <Checkbox checked={filters.inStock} onChange={() => update({ inStock: !filters.inStock })} label="In stock only" />
              </li>
            </ul>
          ),
        },
      ]}
    />
  );
}
