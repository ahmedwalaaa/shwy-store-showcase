/** Header + footer navigation. Edit labels / routes here. */
export const mainNav = [
  { label: "Catalog", href: "/shop", mega: true },
  { label: "Puffers", href: "/shop?category=outerwear" },
  { label: "New", href: "/shop?sort=newest" },
  { label: "Sale", href: "/shop?sale=1" },
  { label: "About", href: "/about" },
] as const;

export const helpLinks = [
  { label: "FAQ", href: "/faq" },
  { label: "Shipping & Returns", href: "/shipping-returns" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "Contact", href: "/contact" },
] as const;

export const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Instagram", href: "/instagram" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Cart", href: "/cart" },
] as const;
