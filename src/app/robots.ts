import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/checkout", "/cart", "/wishlist", "/api/"] },
    sitemap: `${brand.url}/sitemap.xml`,
  };
}
