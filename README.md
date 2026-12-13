# shwy, a streetwear store

[![CI](https://github.com/ahmedwalaaa/shwy-store-showcase/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmedwalaaa/shwy-store-showcase/actions/workflows/ci.yml)

A working online store for a made-up clothing brand, built from scratch with Next.js. It has a shop with filters, product pages you can spin in 3D, a bag, promo codes and a full demo checkout.

**[Open the live store](https://shwy-store.vercel.app/)**

![Homepage with a black hooded jacket in front of a red panel, under a large SHWY wordmark](screenshots/home.png)

## Why I built it

Many small clothing brands in Egypt and the Gulf sell only through Instagram and WhatsApp. Every order is typed out by hand, and customers have nowhere to see the full collection. This project shows what a proper store for a brand like that could be.

## What to try

- **Spin a jacket.** Open any product and drag it.
- **Filter the shop** by size, colour, price or stock, then copy the link. It opens with the same filters.
- **Use a promo code** in the bag: `WELCOME15`, `SHWY10` or `FREESHIP`.
- **Place an order.** "Fill test card" completes the payment step. Nothing is charged.
- **Press `/`** to search from anywhere.

| Shop | Product | Phone |
|---|---|---|
| ![Shop page with filters and a product grid](screenshots/shop.png) | ![Product page with a 3D jacket, sizes and an add to bag button](screenshots/product.png) | ![Shop page on a phone](screenshots/mobile.png) |

## How it works

| Part | How it is built |
|---|---|
| **Product pictures** | There are no photos. Each garment is drawn in code as an SVG ([`GarmentArt.tsx`](src/components/art/GarmentArt.tsx)). |
| **3D viewer** | The front and back pictures are inflated into a solid shape at runtime and lit with three.js, so no 3D model files are needed ([`inflate3d.ts`](src/components/product/inflate3d.ts)). |
| **Bag, wishlist and theme** | A small store built on React's `useSyncExternalStore`, saved in `localStorage` and kept in step between tabs ([`store.ts`](src/lib/store.ts)). |
| **Prices** | Discounts, shipping and tax are worked out in one place ([`cart.ts`](src/lib/cart.ts)). |
| **Shop filters** | Kept in the page address, so a filtered view can be shared ([`shop.ts`](src/lib/shop.ts)). |
| **Accessibility** | Keyboard navigation, visible focus, labelled forms, and animations that respect the reduced motion setting. |

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion and three.js. Hosted on Vercel.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm test
```

The tests cover prices, promo codes, shipping, filters, search, saved data and the form endpoints. GitHub runs them with a lint check and a full build after every push.

## What is not real

The brand, products, reviews, prices and contact details are invented. The checkout takes no payment, the contact and newsletter forms check what you type but send nothing, and orders stay in your own browser. A shop that wanted to use this would need a payment provider, an email service and a product database.

## Want a store like this?

I build online stores in Arabic and English. Write to me at [ahmedwalaa.co@gmail.com](mailto:ahmedwalaa.co@gmail.com).
