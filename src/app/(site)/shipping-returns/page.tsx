import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { PageHero } from "@/components/ui/Bits";
import { Button } from "@/components/ui/Button";
import { PackageIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/motion";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shipping & returns",
  description: "Delivery times, shipping costs, and our 30-day return and exchange policy.",
};

const { shipping } = brand;

const NAV = [
  { id: "shipping", label: "Shipping" },
  { id: "regions", label: "Delivery times" },
  { id: "returns", label: "Returns" },
  { id: "exchanges", label: "Exchanges" },
  { id: "damaged", label: "Damaged items" },
];

const th = "label whitespace-nowrap px-4 py-3.5 text-left font-medium text-muted";
const td = "px-4 py-4 align-top";

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: (string | React.ReactNode)[][] }) {
  return (
    <div className="mt-6 overflow-x-auto border border-line">
      <table className="w-full min-w-[520px] text-[15px]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-surface">
            {head.map((h) => (
              <th key={h} scope="col" className={th}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className={`${td} text-left font-semibold`}>
                    {c}
                  </th>
                ) : (
                  <td key={j} className={`${td} tabular-nums`}>
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const h2 = "display text-[clamp(2.25rem,5vw,3.75rem)]";

export default function ShippingReturnsPage() {
  return (
    <>
      <PageHero
        eyebrow="Policies"
        title="Shipping & returns"
        lead={`Free shipping over ${formatPrice(shipping.freeThreshold)}, orders out the door within 2 business days, and ${shipping.returnWindowDays} days to change your mind.`}
      />

      <div className="container-x grid gap-14 py-14 sm:py-20 lg:grid-cols-[220px_1fr] lg:gap-20">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <p className="label mb-3 text-muted">On this page</p>
          <ul className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto lg:mx-0 lg:flex-col lg:gap-0">
            {NAV.map((n) => (
              <li key={n.id} className="shrink-0">
                <a
                  href={`#${n.id}`}
                  className="flex min-h-11 items-center border-line px-3 text-[14px] font-medium text-muted transition-colors hover:text-fg max-lg:border max-lg:bg-surface lg:border-l lg:hover:border-fg"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-3xl space-y-24">
          <Reveal>
            <section id="shipping" aria-labelledby="shipping-h" className="scroll-mt-28">
              <TruckIcon size={32} />
              <h2 id="shipping-h" className={`${h2} mt-4`}>
                Shipping
              </h2>
              <p className="mt-4 text-muted">
                Every order is packed by hand at our warehouse and ships within 2 business days (Monday–Friday). You&apos;ll receive a tracking link by email as soon as it leaves.
              </p>
              <Table
                caption="Domestic shipping options"
                head={["Method", "Delivery", "Cost"]}
                rows={[
                  [shipping.standard.label, shipping.standard.eta, `${formatPrice(shipping.standard.price)} · free over ${formatPrice(shipping.freeThreshold)}`],
                  [shipping.express.label, shipping.express.eta, formatPrice(shipping.express.price)],
                ]}
              />
              <ul className="mt-6 list-disc space-y-2 pl-5 text-muted">
                <li>Business days exclude weekends and public holidays.</li>
                <li>Limited-drop orders ship in the order they were placed and may take up to 5 business days at launch.</li>
                <li>We can&apos;t ship to PO boxes with Express. Check your address carefully — we can&apos;t redirect parcels once they&apos;ve shipped.</li>
              </ul>
            </section>
          </Reveal>

          <Reveal>
            <section id="regions" aria-labelledby="regions-h" className="scroll-mt-28">
              <PackageIcon size={32} />
              <h2 id="regions-h" className={`${h2} mt-4`}>
                Delivery times
              </h2>
              <p className="mt-4 text-muted">We ship worldwide. International estimates start from the day your order ships.</p>
              <Table
                caption="Delivery estimates and costs by region"
                head={["Region", "Standard", "Express"]}
                rows={[
                  ["United States", `${shipping.standard.eta} · ${formatPrice(shipping.standard.price)}`, `${shipping.express.eta} · ${formatPrice(shipping.express.price)}`],
                  ["Canada", "5–9 business days · $14", "2–4 business days · $26"],
                  ["UK & Europe", "6–10 business days · $18", "3–5 business days · $34"],
                  ["Australia & Japan", "8–14 business days · $22", "4–7 business days · $40"],
                ]}
              />
              <p className="mt-5 text-[14px] text-muted">
                International orders may be charged duties, taxes or handling fees by the destination country. These are the recipient&apos;s responsibility and are collected by the carrier on delivery.
              </p>
            </section>
          </Reveal>

          <Reveal>
            <section id="returns" aria-labelledby="returns-h" className="scroll-mt-28">
              <ReturnIcon size={32} />
              <h2 id="returns-h" className={`${h2} mt-4`}>
                Returns
              </h2>
              <p className="mt-4 text-muted">
                Not quite right? Send it back within <strong className="font-semibold text-fg">{shipping.returnWindowDays} days</strong> of delivery for a refund to your original payment method.
              </p>
              <ol className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2">
                {[
                  ["Request", "Use the contact form (topic: Returns) with your order number and the items you're returning."],
                  ["Label", "We email a prepaid label within one business day for US orders. International returns are at the customer's cost."],
                  ["Send", "Pack items unworn and unwashed with tags attached, in the original packaging where possible."],
                  ["Refund", "Once inspected (2–3 business days) we refund you. Banks may take 5–10 days to post it."],
                ].map(([t, d], i) => (
                  <li key={t} className="bg-bg p-6">
                    <span className="display text-4xl text-muted">0{i + 1}</span>
                    <h3 className="mt-2 text-lg font-semibold">{t}</h3>
                    <p className="mt-1.5 text-[15px] text-muted">{d}</p>
                  </li>
                ))}
              </ol>
              <h3 className="mt-10 text-lg font-semibold">What can be returned</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
                <li>Unworn, unwashed items with all tags attached.</li>
                <li>Full-price items within {shipping.returnWindowDays} days of delivery.</li>
                <li>
                  <strong className="font-semibold text-fg">Final sale:</strong> sale and archive items, gift cards, and items marked &ldquo;final sale&rdquo; can&apos;t be returned.
                </li>
              </ul>
            </section>
          </Reveal>

          <Reveal>
            <section id="exchanges" aria-labelledby="exchanges-h" className="scroll-mt-28">
              <h2 id="exchanges-h" className={h2}>
                Exchanges
              </h2>
              <p className="mt-4 text-muted">
                Need a different size or colour? The fastest way is to return the original for a refund and place a new order, so the size you want doesn&apos;t sell out. If you&apos;d like us to hold stock for an exchange, contact us and we&apos;ll set it aside where we can.
              </p>
            </section>
          </Reveal>

          <Reveal>
            <section id="damaged" aria-labelledby="damaged-h" className="scroll-mt-28">
              <ShieldIcon size={32} />
              <h2 id="damaged-h" className={`${h2} mt-4`}>
                Damaged or faulty items
              </h2>
              <p className="mt-4 text-muted">
                If something arrives damaged, faulty or not as ordered, email a photo within 14 days of delivery. We&apos;ll send a replacement or a full refund including shipping — and you won&apos;t need to send the item back.
              </p>
            </section>
          </Reveal>

          <Reveal>
            <aside className="flex flex-col items-start justify-between gap-6 border border-line bg-surface p-8 sm:flex-row sm:items-center">
              <div>
                <h2 className="display text-4xl">Ready to start a return?</h2>
                <p className="mt-2 text-muted">
                  Or read the{" "}
                  <Link href="/faq" className="underline underline-offset-4 hover:text-fg">
                    FAQ
                  </Link>{" "}
                  for more.
                </p>
              </div>
              <Button href="/contact?topic=returns" size="lg">
                Start a return
              </Button>
            </aside>
          </Reveal>
        </div>
      </div>
    </>
  );
}
