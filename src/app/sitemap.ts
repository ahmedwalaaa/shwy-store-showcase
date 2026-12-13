import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { getAllProducts } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/shop", "/about", "/instagram", "/contact", "/faq", "/size-guide", "/shipping-returns", "/legal/privacy", "/legal/terms"];
  return [
    ...pages.map((p) => ({ url: `${brand.url}${p}`, lastModified: now, priority: p === "" ? 1 : 0.7 })),
    ...getAllProducts().map((p) => ({ url: `${brand.url}/product/${p.slug}`, lastModified: new Date(p.createdAt), priority: 0.8 })),
  ];
}
