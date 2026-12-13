import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/Bits";
import { Reveal } from "@/components/ui/motion";

const INTRO = "shwy is a made-up streetwear brand. The store around it is real, and you can use every part of it.";

export const metadata: Metadata = { title: "About", description: INTRO };

const SOURCE = "https://github.com/ahmedwalaaa/shwy-store-showcase";

const BODY = [
  "Ahmed Walaa, a mechatronics engineering student in Cairo, built this store to show what a small clothing brand could have instead of taking every order by hand in its messages.",
  "The products, reviews, prices and contact details are invented. The jackets and hoodies are drawn by code, so there are no product photos to download.",
  "You can fill a bag, use a promo code and check out with the test card. Nothing is charged, and nothing is shipped.",
];

const TRY = [
  "Spin a jacket in 3D",
  "Filter the shop by size, colour and price",
  "Use the code WELCOME15 in your bag",
  "Place a test order",
  "Switch between dark and light",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={
          <>
            A real store,
            <br />
            a made-up brand
          </>
        }
        lead={INTRO}
      />

      <section aria-label="About this demo" className="container-x grid gap-14 py-20 sm:py-28 lg:grid-cols-[1.2fr_1fr] lg:gap-24">
        <Reveal>
          <div className="space-y-6 text-lg leading-relaxed text-muted sm:text-xl">
            {BODY.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="flex flex-wrap gap-3 pt-4">
              <Button href="/shop" size="lg">
                Open the shop
              </Button>
              <Button href={SOURCE} size="lg" variant="secondary" target="_blank" rel="noopener noreferrer">
                Read the code (opens in a new tab)
              </Button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="border border-line p-7">
            <h2 className="label text-muted">Things to try</h2>
            <ul className="mt-5 grid gap-2.5 text-lg">
              {TRY.map((t) => (
                <li key={t} className="flex items-center gap-3 border-b border-line pb-2.5 last:border-b-0 last:pb-0">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-crimson" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
