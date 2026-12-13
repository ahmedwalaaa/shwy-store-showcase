import { describe, expect, test } from "vitest";
import { getAllProducts, getRelated, isOnSale, searchProducts } from "@/lib/catalog";
import { activeFilterCount, applyFilters, filtersToParams, parseFilters } from "@/lib/shop";

const all = getAllProducts();
const filter = (query: string) => applyFilters(all, parseFilters(new URLSearchParams(query)));

describe("shop filters", () => {
  test("a shared link opens with the same filters", () => {
    const link = "q=puffer&category=outerwear&size=M%2CL&color=Black&price=150p&sale=1&stock=1&sort=price-asc";
    const filters = parseFilters(new URLSearchParams(link));
    expect(parseFilters(filtersToParams(filters))).toEqual(filters);
    expect(activeFilterCount(filters)).toBe(7);
  });

  test("values that do not exist are ignored", () => {
    const filters = parseFilters(new URLSearchParams("category=shoes&price=cheap&sort=random"));
    expect(filters).toMatchObject({ categories: [], price: null, sort: "featured" });
    expect(applyFilters(all, filters)).toHaveLength(all.length);
  });

  test("every product is in exactly one price group", () => {
    const counts = ["u50", "50-100", "100-150", "150p"].map((id) => filter(`price=${id}`).length);
    expect(counts.reduce((a, b) => a + b)).toBe(all.length);
  });

  test("a size filter leaves out products sold out in that size", () => {
    const product = all.find((p) => p.soldOutSizes?.length)!;
    const size = product.soldOutSizes![0];
    const found = filter(`size=${size}`);
    expect(found.length).toBeGreaterThan(0);
    expect(found).not.toContain(product);
  });

  test("sale and price sorting work together", () => {
    const sale = filter("sale=1&sort=price-desc");
    expect(sale.length).toBeGreaterThan(0);
    expect(sale.every(isOnSale)).toBe(true);
    expect(sale.map((p) => p.price)).toEqual(sale.map((p) => p.price).sort((a, b) => b - a));
  });
});

describe("search", () => {
  test("needs every word to match", () => {
    expect(searchProducts("black puffer").length).toBeGreaterThan(0);
    expect(searchProducts("puffer banana")).toEqual([]);
    expect(searchProducts("   ")).toEqual([]);
  });

  test("accented letters match plain ones", () => {
    const names = (q: string) => searchProducts(q).map((p) => p.name);
    expect(names("hoódie")).toEqual(names("hoodie"));
  });

  test("puts a match in the name first", () => {
    expect(searchProducts("hoodie")[0].name.toLowerCase()).toContain("hoodie");
  });
});

describe("catalogue", () => {
  test("ids and page addresses are unique", () => {
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(new Set(all.map((p) => p.slug)).size).toBe(all.length);
  });

  test("a product is never related to itself", () => {
    for (const p of all) expect(getRelated(p).map((r) => r.id)).not.toContain(p.id);
  });
});
