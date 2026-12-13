import { Archivo } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { NoirShell } from "@/components/layout/NoirShell";
import { Overlays } from "@/components/layout/Overlays";
import { StickyNav } from "@/components/landing/StickyNav";

// The ultra-wide wordmark face. Loaded here (not in the root layout) so it is
// only downloaded on the home page.
const wide = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-wide-face", display: "swap" });

/**
 * Home page shell. `data-palette="noir"` switches the colour tokens to the
 * black/red palette for everything inside — including the overlays and footer.
 */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <NoirShell className={wide.variable}>
      <StickyNav />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <Overlays />
    </NoirShell>
  );
}
