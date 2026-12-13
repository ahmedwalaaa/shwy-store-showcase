"use client";

import { CartDrawer } from "../cart/CartDrawer";
import { Toaster } from "../ui/Toaster";
import { MobileNav } from "./MobileNav";
import { SearchOverlay } from "./SearchOverlay";

/**
 * Cart drawer, search, mobile menu and toasts. Each layout renders this INSIDE
 * its own wrapper so the overlays inherit that page's colour palette
 * (e.g. the black/red home page vs the blue shop pages).
 */
export function Overlays() {
  return (
    <>
      <CartDrawer />
      <SearchOverlay />
      <MobileNav />
      <Toaster />
    </>
  );
}
