/**
 * PLACEHOLDER FAQ copy. Values that live in src/config/brand.ts (shipping prices,
 * thresholds, return window) are pulled from there so they stay in sync.
 * Review every answer against your real policies before launch.
 */
import { brand } from "@/config/brand";

export type FaqCategory = "orders" | "shipping" | "returns" | "sizing" | "care" | "payments";

export const faqCategories: { id: FaqCategory; label: string }[] = [
  { id: "orders", label: "Orders" },
  { id: "shipping", label: "Shipping" },
  { id: "returns", label: "Returns" },
  { id: "sizing", label: "Sizing" },
  { id: "care", label: "Product & care" },
  { id: "payments", label: "Payments" },
];

const { shipping } = brand;
const free = `$${shipping.freeThreshold}`;

export const faqs: { id: string; category: FaqCategory; q: string; a: string }[] = [
  {
    id: "order-edit",
    category: "orders",
    q: "Can I change or cancel my order?",
    a: "We pack orders quickly, but we can usually make changes within 2 hours of purchase. Email us with your order number as soon as possible and we'll do our best. Once an order has shipped it can't be changed — you can return it instead.",
  },
  {
    id: "order-confirm",
    category: "orders",
    q: "I didn't get an order confirmation email.",
    a: "Check your spam or promotions folder first. If it isn't there, contact us with the email address you used at checkout and we'll resend it.",
  },
  {
    id: "order-limited",
    category: "orders",
    q: "How do limited drops work?",
    a: "Drops are produced in small runs and go live at a set time. Join the newsletter for the release schedule and early access. When a drop sells out it isn't restocked in the same colourway.",
  },
  {
    id: "ship-time",
    category: "shipping",
    q: "How long will my order take to arrive?",
    a: `Orders ship within 2 business days. ${shipping.standard.label} delivery takes ${shipping.standard.eta}; ${shipping.express.label} takes ${shipping.express.eta}. You'll get a tracking link by email as soon as your parcel leaves our warehouse.`,
  },
  {
    id: "ship-cost",
    category: "shipping",
    q: "How much does shipping cost?",
    a: `Standard shipping is $${shipping.standard.price} and is free on orders over ${free}. Express shipping is $${shipping.express.price}.`,
  },
  {
    id: "ship-intl",
    category: "shipping",
    q: "Do you ship internationally?",
    a: "Yes — we ship to the United States, Canada, the UK, Europe, Australia and Japan. International orders may be subject to duties and import taxes set by the destination country, payable on delivery.",
  },
  {
    id: "ship-track",
    category: "shipping",
    q: "Where is my order?",
    a: "Use the tracking link in your shipping confirmation email. If tracking hasn't updated in 5 days, or the email never arrived, contact us and we'll chase it with the carrier.",
  },
  {
    id: "ret-window",
    category: "returns",
    q: "What is your return policy?",
    a: `You can return unworn, unwashed items with tags attached within ${shipping.returnWindowDays} days of delivery for a refund to your original payment method or an exchange. Sale and archive items are final sale.`,
  },
  {
    id: "ret-how",
    category: "returns",
    q: "How do I start a return?",
    a: "Use the contact form and choose “Returns”, with your order number and the items you'd like to send back. We'll email you a prepaid label within one business day for domestic orders.",
  },
  {
    id: "ret-refund",
    category: "returns",
    q: "When will I get my refund?",
    a: "Once your return arrives and is inspected (usually 2–3 business days), we refund the original payment method. Banks can take another 5–10 business days to post it.",
  },
  {
    id: "ret-damaged",
    category: "returns",
    q: "My item arrived damaged or faulty.",
    a: "We're sorry! Email us a photo within 14 days of delivery and we'll send a replacement or issue a full refund, including shipping, at no cost to you.",
  },
  {
    id: "size-fit",
    category: "sizing",
    q: "How do your pieces fit?",
    a: "Most of our pieces are cut boxy or oversized. Each product page lists its fit and a note on whether to size up or down. For measurements, see the size guide.",
  },
  {
    id: "size-between",
    category: "sizing",
    q: "I'm between sizes — which should I choose?",
    a: "For a boxy, relaxed look take your usual size. If you prefer a closer fit, size down. For bottoms, size up if you're between waist sizes — most pairs have an adjustable waist.",
  },
  {
    id: "care-wash",
    category: "care",
    q: "How should I wash my heavyweight pieces?",
    a: "Turn garments inside out and wash cold with similar colours. Tumble dry low or hang dry. Avoid bleach and don't iron directly over prints. Detailed care is listed on every product page.",
  },
  {
    id: "care-shrink",
    category: "care",
    q: "Will my clothes shrink?",
    a: "Our fabrics are pre-washed and garment dyed to minimise shrinkage, but cotton can still relax by about 2–3% after the first few washes. Washing cold and drying low keeps this to a minimum.",
  },
  {
    id: "pay-methods",
    category: "payments",
    q: "What payment methods do you accept?",
    a: "We accept major credit and debit cards. Additional wallet options will appear at checkout as they're enabled.",
  },
  {
    id: "pay-secure",
    category: "payments",
    q: "Is it safe to pay on your site?",
    a: "Yes. Payments are handled by an industry-standard, PCI-compliant payment provider over an encrypted connection. We never see or store your full card details.",
  },
  {
    id: "pay-promo",
    category: "payments",
    q: "How do I use a promo code?",
    a: "Enter it in the “Promo code” field on the bag page or at checkout and select Apply. Only one code can be used per order, and codes can't be combined or applied to sale items unless stated.",
  },
];
