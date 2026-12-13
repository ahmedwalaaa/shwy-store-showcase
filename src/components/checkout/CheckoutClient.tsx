"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { brand } from "@/config/brand";
import type { Order } from "@/data/types";
import { computeTotals, discountStore, useDiscountCode, useCart, type ShippingMethod } from "@/lib/cart";
import { useHydrated } from "@/lib/hydrated";
import { cartActions, newsletterStore, orderStore } from "@/lib/stores";
import { cn, formatPrice } from "@/lib/utils";
import { PromoCode, Totals } from "../cart/OrderSummaryParts";
import { ProductMedia } from "../product/ProductMedia";
import { Button } from "../ui/Button";
import { Checkbox, SelectField, TextField } from "../ui/Fields";
import { CaretDownIcon, CardIcon, InfoIcon, LockIcon, WarningIcon } from "../ui/icons";

const COUNTRIES: [string, string][] = [
  ["US", "United States"],
  ["CA", "Canada"],
  ["GB", "United Kingdom"],
  ["AU", "Australia"],
  ["DE", "Germany"],
  ["FR", "France"],
  ["NL", "Netherlands"],
  ["JP", "Japan"],
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface Form {
  email: string;
  newsletter: boolean;
  country: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  region: string;
  postal: string;
  phone: string;
  method: ShippingMethod;
  cardName: string;
  cardNumber: string;
  exp: string;
  cvc: string;
}

const INITIAL: Form = {
  email: "",
  newsletter: true,
  country: "US",
  firstName: "",
  lastName: "",
  address1: "",
  address2: "",
  city: "",
  region: "",
  postal: "",
  phone: "",
  method: "standard",
  cardName: "",
  cardNumber: "",
  exp: "",
  cvc: "",
};

const LABELS: Partial<Record<keyof Form, string>> = {
  email: "Email",
  firstName: "First name",
  lastName: "Last name",
  address1: "Address",
  city: "City",
  region: "State / region",
  postal: "Postal code",
  phone: "Phone",
  cardName: "Name on card",
  cardNumber: "Card number",
  exp: "Expiry date",
  cvc: "Security code",
};

/** e.g. "ASH-4K9X2Q". A real backend should issue the order number. */
function makeOrderId() {
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
  return `${brand.name.slice(0, 3).toUpperCase()}-${rand}`;
}

function luhn(digits: string) {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (!EMAIL.test(f.email.trim())) e.email = "Enter a valid email, like name@example.com.";
  if (f.firstName.trim().length < 1) e.firstName = "Enter your first name.";
  if (f.lastName.trim().length < 1) e.lastName = "Enter your last name.";
  if (f.address1.trim().length < 4) e.address1 = "Enter your street address.";
  if (f.city.trim().length < 2) e.city = "Enter your city.";
  if (f.region.trim().length < 2) e.region = "Enter your state or region.";
  if (f.postal.trim().length < 3) e.postal = "Enter your postal code.";
  if (f.phone && f.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number, or leave it blank.";

  const digits = f.cardNumber.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19 || !luhn(digits)) e.cardNumber = "Enter a valid card number.";
  const m = /^(\d{2})\/(\d{2})$/.exec(f.exp);
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12 || new Date(2000 + Number(m[2]), Number(m[1]), 1) <= new Date()) {
    e.exp = "Enter a valid future date (MM/YY).";
  }
  if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = "Enter the 3 or 4 digit code.";
  if (f.cardName.trim().length < 2) e.cardName = "Enter the name on the card.";
  return e;
}

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`sec-${n}`} className="border-t border-line pt-8">
      <h2 id={`sec-${n}`} className="mb-6 flex items-center gap-3 text-xl font-semibold">
        <span aria-hidden="true" className="flex size-8 items-center justify-center bg-fg text-[14px] font-bold text-bg">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function CheckoutClient() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { lines, subtotal } = useCart();
  const code = useDiscountCode();
  const [form, setForm] = useState<Form>(INITIAL);
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [phase, setPhase] = useState<"idle" | "processing" | "done">("idle");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);

  // After a failed submit, move focus to the error summary once it has rendered.
  useEffect(() => {
    if (attempt === 0) return;
    summaryRef.current?.focus();
    summaryRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [attempt]);

  const errors = validate(form);
  const errorKeys = Object.keys(errors) as (keyof Form)[];
  const totals = computeTotals({ subtotal, code, method: form.method });
  const standardFree = computeTotals({ subtotal, code, method: "standard" }).shipping === 0;

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key: keyof Form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => set(key, e.target.value as never);
  const show = (key: keyof Form) => ((submitted || touched[key]) && errors[key] ? errors[key] : undefined);
  const field = (key: keyof Form) => ({
    id: `co-${key}`,
    name: key,
    value: form[key] as string,
    onChange: text(key),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
    error: show(key),
  });

  const useTestCard = () => {
    setForm((f) => ({ ...f, cardName: f.cardName || "Test Customer", cardNumber: "4242 4242 4242 4242", exp: "12/34", cvc: "123" }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (phase !== "idle") return;
    setSubmitted(true);
    if (errorKeys.length) {
      setAttempt((n) => n + 1);
      return;
    }

    setPhase("processing");
    // DEMO: no payment is taken. Replace this block with a call to your payment
    // provider (Stripe Checkout / Payment Element, Shopify, etc.) before going live.
    await new Promise((r) => setTimeout(r, 1500));

    const countryName = COUNTRIES.find(([c]) => c === form.country)?.[1] ?? form.country;
    const order: Order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      email: form.email.trim(),
      lines: lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        color: l.color.name,
        size: l.size,
        qty: l.qty,
        price: l.product.price,
      })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      discountCode: totals.discountDef?.code,
      shipping: totals.shipping,
      shippingLabel: form.method === "express" ? brand.shipping.express.label : brand.shipping.standard.label,
      tax: totals.tax,
      total: totals.total,
      address: [
        `${form.firstName.trim()} ${form.lastName.trim()}`,
        [form.address1.trim(), form.address2.trim()].filter(Boolean).join(", "),
        `${form.city.trim()}, ${form.region.trim()} ${form.postal.trim()}`,
        countryName,
      ],
    };
    if (form.newsletter) newsletterStore.set(order.email);
    orderStore.set(order);
    setPhase("done");
    cartActions.clear();
    discountStore.set(null);
    router.push("/checkout/success");
  };

  if (!hydrated) {
    return (
      <div className="container-x py-12" aria-busy="true">
        <div className="skeleton mb-8 h-14 w-64" />
        <div className="grid gap-12 lg:grid-cols-[1fr_440px]">
          <div className="skeleton h-[600px]" />
          <div className="skeleton h-96" />
        </div>
      </div>
    );
  }

  if (lines.length === 0 && phase === "idle") {
    return (
      <div className="container-x flex flex-col items-start gap-5 py-24 sm:items-center sm:text-center">
        <h1 className="display text-5xl sm:text-7xl">Your bag is empty</h1>
        <p className="max-w-md text-muted">Add something to your bag before checking out.</p>
        <Button href="/shop" size="lg">
          Browse the shop
        </Button>
      </div>
    );
  }

  const busy = phase !== "idle";

  return (
    <div className="container-x py-8 sm:py-12">
      <h1 className="display mb-8 text-[clamp(2.75rem,7vw,5.5rem)]">Checkout</h1>

      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_440px]">
        {/* ── Form ─────────────────────────────────────────────── */}
        <form onSubmit={submit} noValidate className="space-y-10" aria-label="Checkout">
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            aria-live="assertive"
            className={cn("scroll-mt-28 border border-danger p-5 outline-none", !(submitted && errorKeys.length) && "hidden")}
          >
            <p className="mb-2 flex items-center gap-2 font-semibold text-danger">
              <WarningIcon size={20} /> Please fix {errorKeys.length} {errorKeys.length === 1 ? "field" : "fields"} to continue
            </p>
            <ul className="list-disc space-y-1 pl-5 text-[14px]">
              {errorKeys.map((k) => (
                <li key={k}>
                  <a href={`#co-${k}`} className="underline underline-offset-4" onClick={(ev) => { ev.preventDefault(); document.getElementById(`co-${k}`)?.focus(); }}>
                    {LABELS[k] ?? k}
                  </a>
                  : {errors[k]}
                </li>
              ))}
            </ul>
          </div>

          <Section n={1} title="Contact">
            <div className="space-y-2">
              <TextField label="Email" type="email" inputMode="email" autoComplete="email" {...field("email")} />
              <Checkbox checked={form.newsletter} onChange={(e) => set("newsletter", e.target.checked)} label="Email me about new drops and offers" />
            </div>
          </Section>

          <Section n={2} title="Delivery">
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField label="Country / region" autoComplete="country" wrapperClassName="sm:col-span-2" {...field("country")}>
                {COUNTRIES.map(([c, n]) => (
                  <option key={c} value={c} className="bg-elevated">
                    {n}
                  </option>
                ))}
              </SelectField>
              <TextField label="First name" autoComplete="given-name" {...field("firstName")} />
              <TextField label="Last name" autoComplete="family-name" {...field("lastName")} />
              <TextField label="Address" autoComplete="address-line1" wrapperClassName="sm:col-span-2" {...field("address1")} />
              <TextField label="Apartment, suite, etc." optional autoComplete="address-line2" wrapperClassName="sm:col-span-2" {...field("address2")} />
              <TextField label="City" autoComplete="address-level2" {...field("city")} />
              <TextField label="State / region" autoComplete="address-level1" {...field("region")} />
              <TextField label="Postal code" autoComplete="postal-code" inputMode="text" {...field("postal")} />
              <TextField label="Phone" optional type="tel" inputMode="tel" autoComplete="tel" hint="Only used for delivery updates." {...field("phone")} />
            </div>
          </Section>

          <Section n={3} title="Shipping method">
            <fieldset>
              <legend className="sr-only">Shipping method</legend>
              <div className="grid gap-3">
                {(
                  [
                    { id: "standard", ...brand.shipping.standard, price: standardFree ? 0 : brand.shipping.standard.price },
                    { id: "express", ...brand.shipping.express },
                  ] as const
                ).map((m) => (
                  <label
                    key={m.id}
                    className={cn(
                      "flex min-h-16 cursor-pointer items-center gap-4 border p-4 transition-colors",
                      form.method === m.id ? "border-fg bg-surface" : "border-line-strong hover:border-fg",
                    )}
                  >
                    <input type="radio" name="method" value={m.id} checked={form.method === m.id} onChange={() => set("method", m.id)} className="size-5 shrink-0 accent-[var(--fg)]" />
                    <span className="flex-1">
                      <span className="block font-semibold">{m.label}</span>
                      <span className="block text-[14px] text-muted">{m.eta}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{m.price === 0 ? "Free" : formatPrice(m.price, { cents: true })}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </Section>

          <Section n={4} title="Payment">
            {brand.demoMode && (
              <div className="mb-6 flex gap-3 border border-line-strong bg-surface p-4 text-[14px]" role="note">
                <InfoIcon size={22} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Demo checkout — no payment is processed.</p>
                  <p className="mt-1 text-muted">Please don&apos;t enter real card details. Use the test card below to complete a sample order.</p>
                  <button type="button" onClick={useTestCard} className="mt-3 inline-flex min-h-11 items-center gap-2 border border-line-strong px-4 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors hover:border-fg hover:bg-surface-2">
                    <CardIcon size={18} /> Fill test card
                  </button>
                </div>
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                label="Card number"
                wrapperClassName="sm:col-span-2"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 1234 1234 1234"
                {...field("cardNumber")}
                onChange={(e) => set("cardNumber", e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim())}
              />
              <TextField
                label="Expiry (MM/YY)"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/YY"
                {...field("exp")}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                  set("exp", d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                }}
              />
              <TextField
                label="Security code"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="CVC"
                {...field("cvc")}
                onChange={(e) => set("cvc", e.target.value.replace(/\D/g, "").slice(0, 4))}
              />
              <TextField label="Name on card" wrapperClassName="sm:col-span-2" autoComplete="cc-name" {...field("cardName")} />
            </div>
          </Section>

          <div className="border-t border-line pt-8">
            <Button type="submit" size="lg" full disabled={busy} aria-live="polite">
              {busy ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> Processing…
                </>
              ) : (
                <>
                  <LockIcon size={18} /> Place order — {formatPrice(totals.total, { cents: true })}
                </>
              )}
            </Button>
            <p className="mt-4 text-center text-[13px] text-muted">
              By placing your order you agree to our{" "}
              <Link href="/legal/terms" className="underline underline-offset-4 hover:text-fg">
                terms
              </Link>{" "}
              and{" "}
              <Link href="/legal/privacy" className="underline underline-offset-4 hover:text-fg">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </form>

        {/* ── Summary ──────────────────────────────────────────── */}
        <aside aria-label="Order summary" className="max-lg:order-first">
          <div className="border border-line bg-surface lg:sticky lg:top-8">
            <button
              type="button"
              aria-expanded={summaryOpen}
              aria-controls="order-summary"
              onClick={() => setSummaryOpen((o) => !o)}
              className="flex min-h-14 w-full items-center justify-between gap-4 px-5 text-left lg:hidden"
            >
              <span className="flex items-center gap-2 text-[14px] font-semibold">
                {summaryOpen ? "Hide" : "Show"} order summary
                <CaretDownIcon size={16} className={cn("transition-transform duration-300", summaryOpen && "rotate-180")} />
              </span>
              <span className="text-lg font-semibold tabular-nums">{formatPrice(totals.total, { cents: true })}</span>
            </button>

            <div id="order-summary" className={cn("space-y-6 p-5 sm:p-6 max-lg:border-t max-lg:border-line", summaryOpen ? "block" : "max-lg:hidden")}>
              <h2 className="hidden text-[13px] font-semibold uppercase tracking-[0.12em] lg:block">Order summary</h2>
              <ul className="space-y-4">
                {lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-4">
                    <div className="relative aspect-[4/5] w-16 shrink-0">
                      <div className="h-full w-full overflow-hidden border border-line">
                        <ProductMedia product={l.product} colorIndex={l.colorIndex} sizes="64px" />
                      </div>
                      <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-fg text-[11px] font-bold text-bg" aria-label={`Quantity ${l.qty}`}>
                        {l.qty}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold">{l.product.name}</p>
                      <p className="text-[13px] text-muted">
                        {l.color.name}
                        {l.size !== "OS" && <> · {l.size}</>}
                      </p>
                    </div>
                    <p className="text-[15px] font-semibold tabular-nums">{formatPrice(l.lineTotal, { cents: true })}</p>
                  </li>
                ))}
              </ul>
              <PromoCode />
              <Totals subtotal={subtotal} method={form.method} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
