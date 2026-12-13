import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createStore } from "@/lib/store";

const saved = new Map<string, string>();
let onStorage: (e: { key: string | null }) => void;

beforeEach(() => {
  saved.clear();
  vi.stubGlobal("window", {
    localStorage: { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v) },
    addEventListener: (_: string, listener: typeof onStorage) => (onStorage = listener),
  });
});
afterEach(() => vi.unstubAllGlobals());

const bag = () => createStore<string[]>([], { key: "bag" });

test("saves changes and reads them back on the next visit", () => {
  bag().set(["tee"]);
  expect(bag().get()).toEqual(["tee"]);
});

test("damaged or wrongly shaped saved data falls back to the starting value", () => {
  for (const bad of ["not json", "null", "{}", '"tee"', "5"]) {
    saved.set("bag", bad);
    expect(bag().get(), bad).toEqual([]);
  }
});

test("empties when another tab clears the browser's saved data", () => {
  const store = bag();
  store.set(["tee"]);
  saved.clear();
  onStorage({ key: null }); // what browsers send for localStorage.clear()
  expect(store.get()).toEqual([]);
});
