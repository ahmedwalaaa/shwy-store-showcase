/**
 * ════════════════════════════════════════════════════════════════════
 *  BRAND CONFIG  —  every piece of brand-specific text lives here
 * ════════════════════════════════════════════════════════════════════
 *  Name, tagline, contact details, hero + manifesto copy and shipping rules.
 *  Items marked PLACEHOLDER (email, phone, address, social links, domain) are
 *  sample values — replace them with your real details before launch.
 *
 *   1. Name, tagline, contact, socials ......... edit this file
 *   2. Logo ................................... set `logo.src` (see below)
 *   3. Colors ................................. edit the tokens at the top of
 *                                               src/app/globals.css
 *   4. Fonts .................................. src/app/layout.tsx
 *   5. Products + photos ...................... src/data/products.ts
 *   6. Page copy (FAQ, size charts, reviews) .. src/data/*.ts
 *
 *  See README.md → "Replacing the placeholder content" for the full guide.
 */

export const brand = {
  /** Shown in the header, footer, page titles, emails and structured data. */
  name: "shwy",
  /** Used in the footer legal line and policies. */
  legalName: "shwy",
  tagline: "Built for cold. Made for height.",
  description:
    "Cold-weather streetwear built for altitude. Technical puffers, heavyweight fleece and cold-proof staples in small, numbered runs.",
  /**
   * Canonical URL (sitemap + metadata). On Vercel it is filled in automatically from the
   * project's production domain; set NEXT_PUBLIC_SITE_URL (e.g. your own domain) to override.
   * The last value is a PLACEHOLDER used for local builds.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://shwy.example.com"),
  /** Prefix for localStorage keys so multiple stores never collide. */
  storagePrefix: "shwy",

  logo: {
    /**
     * LOGO FILES (transparent SVG/PNG in /public/brand/):
     *   • `src`      — shown on the default dark-blue theme (cream wordmark)
     *   • `srcLight` — shown on the light "ice" theme (brown wordmark)
     * Set `src` to null to fall back to the plain text wordmark below.
     * `width`/`height` are the file's intrinsic size (used for the aspect ratio);
     * `displayHeight` is how tall it renders in the header, in px.
     */
    src: "/brand/shwy-logo-light.svg" as string | null,
    srcLight: "/brand/shwy-logo.svg" as string | null,
    width: 464,
    height: 298,
    displayHeight: 58,
    /** Text used for the spray lettering, footer watermark and the text fallback. */
    wordmark: "SHWY",
    /** Show the small symbol next to the wordmark (off by default). */
    showMark: false,
  },

  /** Invented: the .example domain and 555-01 numbers are reserved and never reach anyone. */
  contact: {
    email: "hello@shwy.example",
    phone: "(555) 010-0142",
    address: ["shwy", "1200 Foundry Row, Unit 4", "Los Angeles, CA 90021"],
    hours: "Mon–Fri · 9am–6pm PT",
    responseTime: "We reply within one business day.",
  },

  /** PLACEHOLDER — replace the hrefs with your real profiles. Remove an entry to hide it. */
  socials: [
    { id: "instagram", label: "Instagram", href: "https://www.instagram.com/" },
    { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/" },
    { id: "x", label: "X", href: "https://x.com/" },
    { id: "youtube", label: "YouTube", href: "https://www.youtube.com/" },
    { id: "pinterest", label: "Pinterest", href: "https://www.pinterest.com/" },
  ] as const,
  /** Handle shown in the social grid on the home page. */
  instagramHandle: "@shwy",

  currency: { code: "USD", locale: "en-US" },

  shipping: {
    /** Orders at or above this subtotal ship free (standard). */
    freeThreshold: 150,
    standard: { label: "Standard", eta: "3–6 business days", price: 8 },
    express: { label: "Express", eta: "1–2 business days", price: 18 },
    returnWindowDays: 30,
  },
  /** Flat estimate for the demo checkout. Replace with real tax logic / provider. */
  taxRate: 0.08,

  /** Valid promo codes for the cart / checkout. */
  discountCodes: [
    { code: "WELCOME15", type: "percent", value: 15, label: "15% off your first order" },
    { code: "SHWY10", type: "percent", value: 10, label: "10% off" },
    { code: "FREESHIP", type: "shipping", value: 100, label: "Free standard shipping" },
  ] as const,

  /** Rotating strip above the header. */
  announcements: [
    "Free shipping on orders over $150",
    "Collection Arctic 01 — now live",
    "30-day returns, no questions asked",
    "Use code WELCOME15 for 15% off your first order",
  ],

  /**
   * Home hero. The big product is drawn from `productSlug` in src/data/products.ts.
   * Set `image` (e.g. "/brand/hero.jpg") to put a photo behind it — ideally a
   * transparent-background model/product cut-out, or a full-bleed lifestyle shot.
   */
  hero: {
    image: null as string | null,
    imageAlt: "",
    labels: ["Series 01", "Series"] as readonly string[],
    titleLines: ["Collection", "Arctic 01™"] as readonly string[],
    productSlug: "shwy-reflective-puffer",
  },

  /**
   * The black/red landing hero on the home page.
   * `image` — put a transparent-background PNG/WebP of a model or product here
   *           (e.g. "/brand/model.png"); it replaces the generated jacket in the
   *           centre. Leave null to use the generated art for `productSlug`.
   */
  landing: {
    image: null as string | null,
    imageAlt: "",
    productSlug: "stealth-shield-puffer",
    tagline: "The Right Fit For The Right Moment",
    words: ["Discover", "Express"] as readonly string[],
    about:
      "Style isn't loud or quiet — it's yours. Find the piece that fits the moment, and walk in like you were always meant to be there.",
    cta: { label: "Start Exploring", href: "/shop" },
    /** Big three-line statement on the red band further down the page. */
    band: ["Right fit.", "Right moment.", "Right you."] as readonly string[],
    bandText:
      "Every piece is cut for a specific kind of moment — the first day, the long night, the walk-in you don't have to explain. Find yours.",
  },

  /** Big statement band near the bottom of the home page. */
  manifesto: {
    /** Optional photo (e.g. "/brand/mountain.jpg") to replace the generated mountain. */
    image: null as string | null,
    lines: ["Built for cold", "Made for height", "Forged to last"] as readonly string[],
    body: "shwy was born in the mountains. Not as a trend, but as a response.",
    tag: "Protocol: Altitude 09_01",
    aside: "For those who climb, not for the crowd.",
  },

  /** Powers the "next drop" countdown on the home page. After `date`, a drop repeats every `everyDays`. */
  nextDrop: { name: "Arctic 02", date: "2026-11-14T17:00:00Z", everyDays: 28 },

  /**
   * Demo mode keeps the checkout from pretending to take real payments.
   * Set to false ONLY after wiring a real payment provider (Stripe, Shopify…).
   */
  demoMode: true,

  /**
   * The seeded reviews in src/data/reviews.ts are PLACEHOLDER copy so the review
   * UI has something to show. Set to false (or delete the file's contents) before
   * you launch — never show invented reviews to real customers.
   */
  showSeedReviews: true,
} as const;

export type Brand = typeof brand;
