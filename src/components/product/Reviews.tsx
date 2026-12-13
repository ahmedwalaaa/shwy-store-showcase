"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { Product, Review } from "@/data/types";
import { useProductReviews } from "@/lib/reviews";
import { helpfulStore, reviewsStore, toast, useHelpful } from "@/lib/stores";
import { cn, formatDate } from "@/lib/utils";
import { Button, IconButton } from "../ui/Button";
import { TextArea, TextField } from "../ui/Fields";
import { CheckIcon, CloseIcon, ThumbIcon } from "../ui/icons";
import { Overlay } from "../ui/Overlay";
import { Stars, StarInput } from "../ui/Stars";

type SortKey = "newest" | "highest" | "lowest" | "helpful";

const FIT_OPTIONS = [
  { id: "small", label: "Runs small" },
  { id: "true", label: "True to size" },
  { id: "large", label: "Runs large" },
] as const;

function FitMeter({ value }: { value: number }) {
  const pct = ((value + 1) / 2) * 100;
  const label = value < -0.35 ? "Runs small" : value > 0.35 ? "Runs large" : "True to size";
  return (
    <div>
      <p className="label mb-3 text-muted">How it fits</p>
      <div className="relative h-1 bg-surface-2" role="img" aria-label={`Customers say: ${label}`}>
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 bg-fg" style={{ left: `${Math.min(96, Math.max(4, pct))}%` }} />
        <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-line-strong" />
      </div>
      <div className="mt-2.5 flex justify-between text-[12px] text-muted">
        <span>Small</span>
        <span>True to size</span>
        <span>Large</span>
      </div>
    </div>
  );
}

function ReviewForm({ product, onDone }: { product: Product; onDone: () => void }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [fit, setFit] = useState<Review["fit"]>();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!rating) next.rating = "Choose a star rating.";
    if (title.trim().length < 3) next.title = "Add a short headline (3+ characters).";
    if (body.trim().length < 20) next.body = "Tell us a little more — at least 20 characters.";
    if (name.trim().length < 2) next.name = "Enter your first name.";
    setErrors(next);

    if (Object.keys(next).length) {
      // Move focus to the first problem so keyboard + screen-reader users land on it.
      const form = e.currentTarget;
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus());
      return;
    }

    // NOTE: reviews are stored on this device only. For a live store, POST to
    // your review service / backend and moderate before publishing.
    reviewsStore.set((list) => [
      {
        id: `mine-${Date.now()}`,
        productId: product.id,
        author: name.trim(),
        location: location.trim() || undefined,
        rating,
        title: title.trim(),
        body: body.trim(),
        date: new Date().toISOString(),
        verified: false,
        fit,
        helpful: 0,
        mine: true,
      },
      ...list,
    ]);
    toast("Thanks — your review has been posted.", "success");
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-7">
        <div>
          <p className="mb-1 text-[13px] font-semibold uppercase tracking-[0.1em]" id="rating-label">
            Overall rating
          </p>
          <div data-invalid={errors.rating ? "true" : undefined} tabIndex={errors.rating ? -1 : undefined}>
            <StarInput value={rating} onChange={setRating} label="Overall rating" error={!!errors.rating} />
          </div>
          {errors.rating && (
            <p role="alert" className="text-[13px] text-danger">
              {errors.rating}
            </p>
          )}
        </div>
        <TextField label="Headline" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} maxLength={80} autoComplete="off" placeholder="Sum it up in a few words" />
        <TextArea label="Your review" value={body} onChange={(e) => setBody(e.target.value)} error={errors.body} maxLength={1200} placeholder="How's the fabric, fit and quality?" />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="First name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="given-name" maxLength={40} />
          <TextField label="Location" optional value={location} onChange={(e) => setLocation(e.target.value)} autoComplete="address-level2" maxLength={40} placeholder="City, State" />
        </div>
        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold uppercase tracking-[0.1em]">
            How did it fit? <span className="label font-normal normal-case tracking-normal text-muted">Optional</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {FIT_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={fit === o.id}
                onClick={() => setFit(fit === o.id ? undefined : o.id)}
                className={cn(
                  "min-h-11 border px-4 text-[14px] font-medium transition-colors",
                  fit === o.id ? "border-fg bg-fg text-bg" : "border-line-strong hover:border-fg",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="flex gap-2.5 border-t border-line p-4 sm:px-7">
        <Button variant="secondary" onClick={onDone} className="flex-1 sm:flex-none">
          Cancel
        </Button>
        <Button type="submit" className="flex-1">
          Post review
        </Button>
      </div>
    </form>
  );
}

export function Reviews({ product }: { product: Product }) {
  const { list, count, avg, dist, fit } = useProductReviews(product.id);
  const helpful = useHelpful();
  const [sort, setSort] = useState<SortKey>("newest");
  const [star, setStar] = useState<number | null>(null);
  const [shown, setShown] = useState(4);
  const [writing, setWriting] = useState(false);

  const visible = useMemo(() => {
    const filtered = star ? list.filter((r) => r.rating === star) : list;
    const arr = [...filtered];
    if (sort === "highest") arr.sort((a, b) => b.rating - a.rating || b.date.localeCompare(a.date));
    else if (sort === "lowest") arr.sort((a, b) => a.rating - b.rating || b.date.localeCompare(a.date));
    else if (sort === "helpful") arr.sort((a, b) => b.helpful - a.helpful);
    else arr.sort((a, b) => b.date.localeCompare(a.date));
    return arr;
  }, [list, sort, star]);

  const vote = (id: string) => helpfulStore.set((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24 border-t border-line">
      <div className="container-x grid gap-12 py-16 sm:py-24 lg:grid-cols-[340px_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="reviews-title" className="display text-[clamp(2.5rem,6vw,4.5rem)]">
            Reviews
          </h2>

          {count > 0 ? (
            <>
              <div className="mt-6 flex items-end gap-4">
                <span className="display text-7xl tabular-nums">{avg.toFixed(1)}</span>
                <div className="pb-2">
                  <Stars value={avg} size={18} />
                  <p className="mt-1 text-[14px] text-muted">
                    {count} review{count > 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <ul className="mt-7 space-y-1" aria-label="Filter reviews by rating">
                {dist.map((n, i) => {
                  const s = 5 - i;
                  const active = star === s;
                  return (
                    <li key={s}>
                      <button
                        type="button"
                        aria-pressed={active}
                        disabled={n === 0}
                        onClick={() => {
                          setStar(active ? null : s);
                          setShown(4);
                        }}
                        className={cn("group flex min-h-9 w-full items-center gap-3 text-[13px] disabled:opacity-40", active && "font-semibold")}
                      >
                        <span className="w-12 text-left tabular-nums">{s} star{s > 1 ? "s" : ""}</span>
                        <span className="h-1.5 flex-1 bg-surface-2">
                          <span className={cn("block h-full transition-all duration-700 ease-out-expo", active ? "bg-accent" : "bg-fg")} style={{ width: `${count ? (n / count) * 100 : 0}%` }} />
                        </span>
                        <span className="w-6 text-right tabular-nums text-muted">{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {fit !== null && (
                <div className="mt-8">
                  <FitMeter value={fit} />
                </div>
              )}
            </>
          ) : (
            <p className="mt-4 text-muted">No reviews yet. Be the first to tell us how it wears.</p>
          )}

          <Button variant="secondary" className="mt-8" onClick={() => setWriting(true)}>
            Write a review
          </Button>
        </div>

        <div>
          {count > 0 && (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <p className="text-[14px] text-muted" role="status" aria-live="polite">
                Showing {Math.min(shown, visible.length)} of {visible.length}
                {star ? ` ${star}-star` : ""} review{visible.length === 1 ? "" : "s"}
                {star && (
                  <button type="button" onClick={() => setStar(null)} className="ml-2 underline underline-offset-4 hover:text-fg">
                    Clear filter
                  </button>
                )}
              </p>
              <div>
                <label htmlFor="review-sort" className="sr-only">
                  Sort reviews
                </label>
                <select
                  id="review-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="min-h-11 cursor-pointer border border-line-strong bg-transparent px-3 text-[14px] font-medium hover:border-fg"
                >
                  <option className="bg-elevated" value="newest">Newest</option>
                  <option className="bg-elevated" value="highest">Highest rated</option>
                  <option className="bg-elevated" value="lowest">Lowest rated</option>
                  <option className="bg-elevated" value="helpful">Most helpful</option>
                </select>
              </div>
            </div>
          )}

          <ul className="divide-y divide-line">
            {visible.slice(0, shown).map((r) => {
              const voted = helpful.includes(r.id);
              return (
                <li key={r.id}>
                  <article className="py-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Stars value={r.rating} size={16} />
                      <time dateTime={r.date} className="text-[13px] text-muted">
                        {formatDate(r.date)}
                      </time>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold">{r.title}</h3>
                    <p className="mt-2 max-w-2xl leading-relaxed text-muted">{r.body}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
                      <span className="font-semibold">{r.author}</span>
                      {r.location && <span className="text-muted">{r.location}</span>}
                      {r.verified && (
                        <span className="label inline-flex items-center gap-1 text-success">
                          <CheckIcon size={12} weight="bold" /> Verified buyer
                        </span>
                      )}
                      {r.mine && <span className="label bg-surface-2 px-2 py-1">Your review</span>}
                      {r.fit && <span className="text-muted">Fit: {FIT_OPTIONS.find((f) => f.id === r.fit)?.label}</span>}
                    </div>
                    <button
                      type="button"
                      aria-pressed={voted}
                      onClick={() => vote(r.id)}
                      className={cn(
                        "mt-4 inline-flex min-h-11 items-center gap-2 border px-3.5 text-[13px] font-medium transition-colors",
                        voted ? "border-fg bg-fg text-bg" : "border-line-strong hover:border-fg",
                      )}
                    >
                      <ThumbIcon size={16} weight={voted ? "fill" : "regular"} />
                      Helpful ({r.helpful + (voted ? 1 : 0)})
                    </button>
                  </article>
                </li>
              );
            })}
          </ul>

          {visible.length > shown && (
            <Button variant="secondary" className="mt-4" onClick={() => setShown((n) => n + 4)}>
              Show more reviews
            </Button>
          )}
          {count > 0 && visible.length === 0 && <p className="py-10 text-muted">No reviews with that rating yet.</p>}
        </div>
      </div>

      <Overlay open={writing} onClose={() => setWriting(false)} side="center" label={`Write a review for ${product.name}`} width="w-[min(94vw,640px)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-3 sm:px-7">
          <div>
            <h2 className="display text-3xl">Write a review</h2>
            <p className="text-[13px] text-muted">{product.name}</p>
          </div>
          <IconButton label="Close review form" onClick={() => setWriting(false)}>
            <CloseIcon size={22} />
          </IconButton>
        </div>
        <ReviewForm product={product} onDone={() => setWriting(false)} />
      </Overlay>
    </section>
  );
}
