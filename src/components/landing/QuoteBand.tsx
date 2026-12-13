import Link from "next/link";
import { brand } from "@/config/brand";
import { Bracket } from "../ui/Decor";
import { ArrowRightIcon } from "../ui/icons";
import { Reveal } from "../ui/motion";

/** Big red statement panel — the "right fit, right moment, right you" quote. */
export function QuoteBand() {
  const { landing } = brand;
  return (
    <section aria-labelledby="quote-title" className="container-x py-16 sm:py-24">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[2.2rem] bg-crimson px-6 py-14 text-white sm:px-14 sm:py-20 lg:rounded-[3rem]">
          {/* outlined watermark of the name */}
          <span
            aria-hidden="true"
            className="font-wide pointer-events-none absolute -bottom-[0.18em] -right-[0.06em] -z-10 select-none text-[clamp(8rem,26vw,24rem)] text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.28)]"
          >
            {brand.logo.wordmark}
          </span>
          <p className="mb-6">
            <Bracket>{brand.name}</Bracket>
          </p>
          <h2 id="quote-title" className="font-wide max-w-[14ch] text-[clamp(2.4rem,7.4vw,7rem)] leading-[0.9]">
            {landing.band.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className="mt-8 max-w-md text-[1.05rem] leading-relaxed text-white/90">{landing.bandText}</p>
          <Link
            href="/shop"
            className="group mt-9 inline-flex h-14 items-center gap-3 rounded-full bg-white px-8 text-[15px] font-medium text-black transition-transform duration-300 hover:scale-[1.03]"
          >
            Shop the collection
            <ArrowRightIcon size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
