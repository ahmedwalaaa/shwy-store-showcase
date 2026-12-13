import type { ReactNode } from "react";
import { AnnouncementBar } from "./AnnouncementBar";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { NoirShell } from "./NoirShell";
import { Overlays } from "./Overlays";

/** Announcement bar + header + footer shell shared by the storefront pages (black/red palette). */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <NoirShell>
      <AnnouncementBar />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <Overlays />
    </NoirShell>
  );
}
