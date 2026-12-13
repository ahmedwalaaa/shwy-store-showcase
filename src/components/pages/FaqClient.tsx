"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { faqCategories, faqs, type FaqCategory } from "@/data/faqs";
import { pluralize } from "@/lib/utils";
import { Accordion } from "../ui/Accordion";
import { Button } from "../ui/Button";
import { SearchIcon } from "../ui/icons";
import { Tabs, panelId, tabId } from "../ui/Tabs";

type Tab = "all" | FaqCategory;

export function FaqClient() {
  const base = useId();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const items = useMemo(
    () =>
      faqs.filter(
        (f) =>
          (tab === "all" || f.category === tab) &&
          (!query || f.q.toLowerCase().includes(query) || f.a.toLowerCase().includes(query)),
      ),
    [tab, query],
  );

  return (
    <div className="container-x py-12 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="relative">
          <label htmlFor={`${base}-search`} className="sr-only">
            Search the FAQ
          </label>
          <SearchIcon size={22} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id={`${base}-search`}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search questions — shipping, returns, sizing…"
            autoComplete="off"
            className="min-h-14 w-full border border-line-strong bg-surface-2/50 pl-12 pr-4 text-[16px] text-fg transition-colors placeholder:text-muted hover:border-fg focus:border-fg"
          />
        </div>

        <Tabs<Tab>
          base={base}
          label="FAQ categories"
          value={tab}
          onChange={setTab}
          tabs={[{ id: "all", label: "All" }, ...faqCategories]}
          className="mt-6"
        />

        <div role="tabpanel" id={panelId(base, tab)} aria-labelledby={tabId(base, tab)} className="mt-6">
          <p className="mb-4 text-[14px] text-muted" role="status" aria-live="polite">
            {pluralize(items.length, "question")}
            {query ? ` matching “${q.trim()}”` : ""}
          </p>

          {items.length > 0 ? (
            <Accordion
              key={`${tab}-${query}`}
              size="lg"
              multiple={false}
              items={items.map((f) => ({ id: f.id, title: f.q, content: <p className="max-w-2xl">{f.a}</p> }))}
            />
          ) : (
            <div className="border border-line px-6 py-14 text-center">
              <p className="display text-4xl">No answers found</p>
              <p className="mx-auto mt-3 max-w-md text-muted">Try fewer words, or ask us directly — we reply within one business day.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button variant="secondary" onClick={() => { setQ(""); setTab("all"); }}>
                  Reset search
                </Button>
                <Button href="/contact">Contact us</Button>
              </div>
            </div>
          )}
        </div>

        <aside className="mt-16 grid gap-6 border border-line bg-surface p-7 sm:grid-cols-[1fr_auto] sm:items-center sm:p-9">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Still need a hand?</h2>
            <p className="mt-2 text-muted">Our team answers every message personally. Check the{" "}
              <Link href="/size-guide" className="underline underline-offset-4 hover:text-fg">size guide</Link> or{" "}
              <Link href="/shipping-returns" className="underline underline-offset-4 hover:text-fg">shipping &amp; returns</Link>, or get in touch.
            </p>
          </div>
          <Button href="/contact" size="lg">
            Contact support
          </Button>
        </aside>
      </div>
    </div>
  );
}
