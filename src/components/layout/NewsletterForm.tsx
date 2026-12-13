"use client";

import { useId, useState, type FormEvent } from "react";
import { newsletterStore, toast, useNewsletter } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { Button } from "../ui/Button";
import { ArrowRightIcon, CheckCircleIcon, CopyIcon, WarningIcon } from "../ui/icons";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Newsletter signup. Posts to /api/newsletter — wire that route to your email provider. */
export function NewsletterForm({ code = "WELCOME15", className }: { code?: string; className?: string }) {
  const id = useId();
  const saved = useNewsletter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast(`Code ${code} copied`, "success", 2400);
    } catch {
      toast(`Your code: ${code}`, "info", 4000);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError("Enter a valid email address, like name@example.com.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      if (!res.ok) throw new Error("bad response");
      newsletterStore.set(value);
      setEmail("");
    } catch {
      setError("Something went wrong on our side. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  if (saved) {
    return (
      <div className={cn("border border-line-strong p-5", className)} role="status">
        <p className="flex items-center gap-2 text-[15px] font-semibold">
          <CheckCircleIcon size={20} className="text-success" /> You&apos;re on the list.
        </p>
        <p className="mt-1.5 text-[14px] text-muted">
          Use this code for 15% off your first order:
        </p>
        <button
          type="button"
          onClick={copy}
          className="mt-3 flex min-h-11 items-center gap-3 border border-dashed border-line-strong px-4 font-mono text-[15px] font-semibold tracking-[0.18em] transition-colors hover:border-fg"
          aria-label={`Copy discount code ${code}`}
        >
          {code}
          <CopyIcon size={16} />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={className} aria-label="Newsletter signup">
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : `${id}-hint`}
          className={cn(
            "min-h-12 min-w-0 flex-1 border bg-surface-2/50 px-4 text-[16px] text-fg placeholder:text-muted transition-colors",
            error ? "border-danger" : "border-line-strong hover:border-fg focus:border-fg",
          )}
        />
        <Button type="submit" disabled={busy} className="sm:min-w-36">
          {busy ? "Joining…" : <>Join <ArrowRightIcon size={16} /></>}
        </Button>
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-2 flex items-start gap-1.5 text-[13px] text-danger">
          <WarningIcon size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="mt-2 text-[13px] text-muted">
          Early drop access and 15% off your first order. Unsubscribe anytime.
        </p>
      )}
    </form>
  );
}
