import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { brand } from "@/config/brand";
import { ContactForm } from "@/components/pages/ContactForm";
import { PageHero } from "@/components/ui/Bits";
import { ArrowUpRightIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon, socialIcons } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${brand.name}. ${brand.contact.responseTime}`,
};

const card = "flex gap-4 border-b border-line py-5 first:pt-0";

export default function ContactPage() {
  const { contact } = brand;
  return (
    <>
      <PageHero eyebrow="Get in touch" title="Contact" lead={`Questions about an order, sizing or a collaboration? ${contact.responseTime}`} />

      <div className="container-x grid gap-16 py-12 sm:py-16 lg:grid-cols-[380px_1fr] lg:gap-24">
        <aside aria-label="Contact details" className="order-2 lg:order-1">
          <ul>
            <li className={card}>
              <MailIcon size={24} className="mt-0.5 shrink-0" />
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em]">Email</h2>
                <a href={`mailto:${contact.email}`} className="mt-1 inline-block text-lg underline-offset-4 hover:underline">
                  {contact.email}
                </a>
              </div>
            </li>
            <li className={card}>
              <PhoneIcon size={24} className="mt-0.5 shrink-0" />
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em]">Phone</h2>
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="mt-1 inline-block text-lg underline-offset-4 hover:underline">
                  {contact.phone}
                </a>
              </div>
            </li>
            <li className={card}>
              <ClockIcon size={24} className="mt-0.5 shrink-0" />
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em]">Hours</h2>
                <p className="mt-1 text-lg">{contact.hours}</p>
              </div>
            </li>
            <li className={card}>
              <PinIcon size={24} className="mt-0.5 shrink-0" />
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em]">Address</h2>
                <address className="mt-1 text-lg not-italic">
                  {contact.address.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </address>
                <p className="mt-1 text-[13px] text-muted">By appointment only.</p>
              </div>
            </li>
          </ul>

          <h2 className="label mb-3 mt-8 text-muted">Follow along</h2>
          <ul className="flex flex-wrap gap-2">
            {brand.socials.map((s) => {
              const Icon = socialIcons[s.id];
              return (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${brand.name} on ${s.label} (opens in a new tab)`}
                    className="flex size-12 items-center justify-center border border-line transition-colors hover:border-fg hover:bg-fg hover:text-bg"
                  >
                    <Icon size={22} />
                  </a>
                </li>
              );
            })}
          </ul>

          <Link href="/faq" className="group mt-10 flex items-center justify-between gap-4 border border-line p-5 transition-colors hover:border-fg">
            <span>
              <span className="block font-semibold">Looking for a quick answer?</span>
              <span className="text-[14px] text-muted">Browse the FAQ first.</span>
            </span>
            <ArrowUpRightIcon size={22} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </aside>

        <div className="order-1 lg:order-2">
          <h2 className="display mb-8 text-4xl sm:text-5xl">Send a message</h2>
          <Suspense fallback={<div className="skeleton h-[520px]" aria-busy="true" />}>
            <ContactForm />
          </Suspense>
        </div>
      </div>
    </>
  );
}
