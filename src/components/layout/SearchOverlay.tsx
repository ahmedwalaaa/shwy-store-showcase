"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { bestsellers, getCategory, searchProducts } from "@/lib/catalog";
import { ui, useUi } from "@/lib/stores";
import { pluralize } from "@/lib/utils";
import { ProductMedia } from "../product/ProductMedia";
import { Price } from "../ui/Bits";
import { IconButton } from "../ui/Button";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "../ui/icons";
import { Overlay } from "../ui/Overlay";

const SUGGESTIONS = ["Hoodie", "Cargo", "Black tee", "Cap", "Jacket", "Bag", "New"];

function SearchPanel() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const query = q.trim();
  const results = useMemo(() => searchProducts(query, 12), [query]);
  const popular = useMemo(() => bestsellers(4), []);
  const close = () => ui.close("search");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!query) return;
    close();
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="flex max-h-[100dvh] flex-col">
      <div className="container-x flex items-center gap-2 border-b border-line py-3">
        <form
          onSubmit={submit}
          role="search"
          className="flex flex-1 items-center gap-3 border-b-2 border-transparent transition-colors focus-within:border-fg"
        >
          <SearchIcon size={24} className="shrink-0 text-muted" />
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            id="site-search"
            data-autofocus
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search hoodies, cargos, caps…"
            className="h-14 w-full min-w-0 bg-transparent text-xl font-medium text-fg outline-none placeholder:text-muted sm:text-3xl"
          />
          <button type="submit" className="sr-only">
            Search
          </button>
        </form>
        <span className="label hidden text-muted sm:inline">Esc</span>
        <IconButton label="Close search" onClick={close}>
          <CloseIcon size={22} />
        </IconButton>
      </div>

      <div className="container-x min-h-0 flex-1 overflow-y-auto overscroll-contain py-8">
        {!query ? (
          <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
            <div>
              <h2 className="label mb-4 text-muted">Trending searches</h2>
              <ul className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => setQ(s)}
                      className="min-h-11 border border-line-strong px-4 text-[14px] font-medium transition-colors hover:border-fg hover:bg-surface-2"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="label mb-4 text-muted">Popular right now</h2>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {popular.map((p) => (
                  <li key={p.id}>
                    <Link href={`/product/${p.slug}`} onClick={close} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden">
                        <ProductMedia product={p} sizes="(min-width: 640px) 18vw, 45vw" />
                      </div>
                      <p className="mt-2 truncate text-[14px] font-semibold group-hover:underline group-hover:underline-offset-4">{p.name}</p>
                      <Price price={p.price} compareAt={p.compareAtPrice} className="text-[13px] text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : results.length > 0 ? (
          <div>
            <p className="label mb-4 text-muted" aria-live="polite">
              {pluralize(results.length, "result")} for “{query}”
            </p>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2 xl:grid-cols-3">
              {results.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/product/${p.slug}`}
                    onClick={close}
                    className="group flex items-center gap-4 border border-transparent p-2 transition-colors hover:border-line-strong hover:bg-surface"
                  >
                    <span className="relative block aspect-[4/5] w-16 shrink-0 overflow-hidden">
                      <ProductMedia product={p} sizes="64px" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{p.name}</span>
                      <span className="block text-[13px] text-muted">{getCategory(p.category)?.label}</span>
                    </span>
                    <Price price={p.price} compareAt={p.compareAtPrice} className="text-[14px] font-semibold" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={`/shop?q=${encodeURIComponent(query)}`}
              onClick={close}
              className="group mt-6 inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em]"
            >
              View all results
              <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        ) : (
          <div className="max-w-lg py-6" aria-live="polite">
            <p className="display text-4xl sm:text-5xl">No matches</p>
            <p className="mt-3 text-muted">
              Nothing found for “{query}”. Check the spelling, or try a broader term like “hoodie” or “black”.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {SUGGESTIONS.slice(0, 4).map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => setQ(s)}
                    className="min-h-11 border border-line-strong px-4 text-[14px] font-medium transition-colors hover:border-fg"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export function SearchOverlay() {
  const { search } = useUi();
  return (
    <Overlay open={search} onClose={() => ui.close("search")} side="top" label="Search" className="max-h-[92dvh]" bg="bg-bg">
      <SearchPanel />
    </Overlay>
  );
}
