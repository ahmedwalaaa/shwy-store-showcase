import Link from "next/link";
import { brand } from "@/config/brand";
import { companyLinks, helpLinks } from "@/config/nav";
import { categories } from "@/lib/catalog";
import { Logo } from "../art/Logo";
import { MailIcon, PhoneIcon, PinIcon, socialIcons } from "../ui/icons";
import { NewsletterForm } from "./NewsletterForm";

const linkClass = "inline-flex min-h-9 items-center text-[15px] text-muted transition-colors hover:text-fg";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line bg-elevated">
      <div className="container-x pt-16 sm:pt-20">
        <div className="grid gap-14 lg:grid-cols-[1.25fr_1fr]">
          <div id="newsletter" className="scroll-mt-28">
            <p className="label mb-4 text-muted">Join the list</p>
            <h2 className="display max-w-xl text-[clamp(2.75rem,7vw,5.5rem)]">First to know. First to wear.</h2>
            <p className="mt-5 max-w-md text-muted">
              Drop dates, restocks and early access — straight to your inbox. No spam, ever.
            </p>
            <NewsletterForm className="mt-8 max-w-lg" />
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            <nav aria-label="Shop">
              <h3 className="label mb-4 text-fg">Shop</h3>
              <ul>
                <li>
                  <Link href="/shop" className={linkClass}>
                    All products
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/shop?category=${c.id}`} className={linkClass}>
                      {c.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/shop?sale=1" className={linkClass}>
                    Sale
                  </Link>
                </li>
              </ul>
            </nav>
            <nav aria-label="Help">
              <h3 className="label mb-4 text-fg">Help</h3>
              <ul>
                {helpLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Company" className="col-span-2 sm:col-span-1">
              <h3 className="label mb-4 text-fg">Company</h3>
              <ul>
                {companyLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/legal/privacy" className={linkClass}>
                    Privacy policy
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms" className={linkClass}>
                    Terms of service
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-line py-10 md:grid-cols-[1fr_auto] md:items-end">
          <div className="flex flex-col gap-6">
            <Link href="/" aria-label={`${brand.name} — home`} className="w-fit">
              <Logo />
            </Link>
            <address className="grid gap-1 text-[14px] not-italic text-muted sm:grid-cols-3 sm:gap-8">
              <a href={`mailto:${brand.contact.email}`} className="flex min-h-9 items-center gap-2 transition-colors hover:text-fg">
                <MailIcon size={17} className="shrink-0" />
                {brand.contact.email}
              </a>
              <a href={`tel:${brand.contact.phone.replace(/[^\d+]/g, "")}`} className="flex min-h-9 items-center gap-2 transition-colors hover:text-fg">
                <PhoneIcon size={17} className="shrink-0" />
                {brand.contact.phone}
              </a>
              <span className="flex min-h-9 items-center gap-2">
                <PinIcon size={17} className="shrink-0" />
                {brand.contact.address[2]}
              </span>
            </address>
          </div>

          <ul className="flex items-center gap-1" aria-label="Social media">
            {brand.socials.map((s) => {
              const Icon = socialIcons[s.id];
              return (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${brand.name} on ${s.label} (opens in a new tab)`}
                    className="flex size-12 items-center justify-center border border-line transition-colors duration-300 hover:border-fg hover:bg-fg hover:text-bg"
                  >
                    <Icon size={22} />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-6 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {brand.legalName} All rights reserved.
          </p>
          <p>{brand.tagline}</p>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none -mb-[0.09em] select-none text-center leading-[0.78]">
        <span className="display block text-[clamp(5.5rem,27vw,26rem)] text-fg/[0.06]">{brand.logo.wordmark}</span>
      </div>
    </footer>
  );
}
