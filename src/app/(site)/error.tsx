"use client";

import { Button } from "@/components/ui/Button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="container-x py-24 sm:py-32" role="alert">
      <p className="label text-muted">Something went wrong</p>
      <h1 className="display mt-4 text-[clamp(3.5rem,12vw,9rem)]">Well, that broke.</h1>
      <p className="mt-6 max-w-lg text-lg text-muted">
        An unexpected error stopped this page from loading. It&apos;s on us. Try again, or head back to the shop.
        {error.digest && <span className="mt-2 block text-[13px]">Reference: {error.digest}</span>}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button href="/shop" size="lg" variant="secondary">
          Back to shop
        </Button>
      </div>
    </section>
  );
}
