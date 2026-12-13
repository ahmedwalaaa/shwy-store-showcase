import { describe, expect, test } from "vitest";
import { brand } from "@/config/brand";
import { computeTotals, findDiscount, freeShippingProgress } from "@/lib/cart";

const { freeThreshold, standard, express } = brand.shipping;

describe("discount codes", () => {
  test("work in any letter case, with stray spaces", () => {
    expect(findDiscount("  welcome15 ")?.code).toBe("WELCOME15");
  });

  test("unknown and empty codes are ignored", () => {
    expect(findDiscount("FREE100")).toBeUndefined();
    expect(findDiscount("")).toBeUndefined();
    expect(findDiscount(null)).toBeUndefined();
  });
});

describe("order totals", () => {
  test("a small order pays standard shipping and tax", () => {
    expect(computeTotals({ subtotal: 100 })).toMatchObject({ discount: 0, shipping: standard.price, tax: 8, total: 116 });
  });

  test("a percentage code comes off before tax, and shipping is not discounted", () => {
    expect(computeTotals({ subtotal: 100, code: "WELCOME15" })).toMatchObject({ discount: 15, tax: 6.8, total: 99.8 });
  });

  test("standard shipping becomes free exactly at the threshold", () => {
    expect(computeTotals({ subtotal: freeThreshold - 1 }).shipping).toBe(standard.price);
    expect(computeTotals({ subtotal: freeThreshold }).shipping).toBe(0);
  });

  test("a code does not take away free shipping the bag already earned", () => {
    expect(computeTotals({ subtotal: freeThreshold, code: "WELCOME15" }).shipping).toBe(0);
  });

  test("FREESHIP covers standard shipping but not express", () => {
    expect(computeTotals({ subtotal: 40, code: "FREESHIP" }).shipping).toBe(0);
    expect(computeTotals({ subtotal: 40, code: "FREESHIP", method: "express" }).shipping).toBe(express.price);
  });

  test("an empty bag costs nothing", () => {
    expect(computeTotals({ subtotal: 0, method: "express" }).total).toBe(0);
  });

  test("totals never have fractions of a cent", () => {
    for (let subtotal = 1; subtotal <= 400; subtotal++) {
      const { total } = computeTotals({ subtotal, code: "WELCOME15" });
      expect(total).toBe(Number(total.toFixed(2)));
    }
  });
});

test("the free shipping bar stops at 100%", () => {
  expect(freeShippingProgress(freeThreshold / 2)).toMatchObject({ pct: 50, remaining: freeThreshold / 2, reached: false });
  expect(freeShippingProgress(freeThreshold * 3)).toMatchObject({ pct: 100, remaining: 0, reached: true });
});
