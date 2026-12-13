import { expect, test } from "vitest";
import { nextDropTime } from "@/lib/drop";

const first = "2026-11-14T17:00:00Z";
const next = (now: string) => new Date(nextDropTime(first, 28, Date.parse(now))).toISOString();

test("counts down to the first drop", () => {
  expect(next("2026-11-01T00:00:00Z")).toBe("2026-11-14T17:00:00.000Z");
});

test("moves to the following drop the moment one goes live", () => {
  expect(next("2026-11-14T16:59:59Z")).toBe("2026-11-14T17:00:00.000Z");
  expect(next("2026-11-14T17:00:00Z")).toBe("2026-12-12T17:00:00.000Z");
});

test("still has a date years later", () => {
  const now = Date.parse("2030-06-01T00:00:00Z");
  expect(nextDropTime(first, 28, now)).toBeGreaterThan(now);
});
