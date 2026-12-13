import Link from "next/link";
import { brand } from "@/config/brand";
import { PageHero } from "../ui/Bits";
import { WarningIcon } from "../ui/icons";

export interface LegalSection {
  title: string;
  body: string[];
}

/** Shared layout for the legal pages. The content passed in is TEMPLATE TEXT only. */
export function LegalPage({ eyebrow, title, updated, sections }: { eyebrow: string; title: string; updated: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} lead={`Last updated ${updated}.`} />
      <div className="container-x py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <div role="note" className="mb-12 flex gap-3 border border-line-strong bg-surface p-5 text-[14px]">
            <WarningIcon size={22} className="mt-0.5 shrink-0" />
            <p>
              <strong className="font-semibold">Template text — not legal advice.</strong> This page is placeholder content for a sample store. Have a qualified professional write or review your
              {` ${title.toLowerCase()} `}before you launch.
            </p>
          </div>
          <ol className="space-y-12">
            {sections.map((s, i) => (
              <li key={s.title}>
                <h2 className="text-2xl font-semibold">
                  <span className="mr-3 text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                <div className="mt-4 space-y-4 leading-relaxed text-muted">
                  {s.body.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-16 border-t border-line pt-8 text-[15px] text-muted">
            Questions? Email{" "}
            <a href={`mailto:${brand.contact.email}`} className="text-fg underline underline-offset-4">
              {brand.contact.email}
            </a>{" "}
            or visit our{" "}
            <Link href="/contact" className="text-fg underline underline-offset-4">
              contact page
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
