import Link from "next/link";
import { brand } from "@/config/brand";
import { Logo } from "@/components/art/Logo";
import { NoirShell } from "@/components/layout/NoirShell";
import { Overlays } from "@/components/layout/Overlays";
import { ArrowLeftIcon, LockIcon } from "@/components/ui/icons";

/** Distraction-free shell for checkout: logo, a way back, and a security cue. */
export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <NoirShell>
      <header className="border-b border-line bg-bg">
        <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center">
          <Link href="/shop" className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-fg">
            <ArrowLeftIcon size={16} /> <span className="max-sm:sr-only">Continue shopping</span>
          </Link>
          <Link href="/" aria-label={`${brand.name} — home`} className="flex min-h-11 items-center">
            <Logo />
          </Link>
          <p className="label flex items-center justify-end gap-1.5 text-muted">
            <LockIcon size={15} /> <span className="max-sm:sr-only">Secure checkout</span>
          </p>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Overlays />
      <footer className="border-t border-line py-8 text-center text-[13px] text-muted">
        <p>
          © {new Date().getFullYear()} {brand.legalName} ·{" "}
          <Link href="/shipping-returns" className="underline underline-offset-4 hover:text-fg">
            Shipping &amp; returns
          </Link>{" "}
          ·{" "}
          <Link href="/legal/privacy" className="underline underline-offset-4 hover:text-fg">
            Privacy
          </Link>{" "}
          ·{" "}
          <Link href="/legal/terms" className="underline underline-offset-4 hover:text-fg">
            Terms
          </Link>
        </p>
      </footer>
    </NoirShell>
  );
}
