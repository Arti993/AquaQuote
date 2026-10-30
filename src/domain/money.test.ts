import { expect, it } from "vitest";
import { decimalUnits, lineTotal, totals } from "./money.ts";
it("calculates decimal quantities in integer kopecks", () => {
  expect(decimalUnits("0,125", 3)).toBe(125);
  expect(lineTotal(101, 500)).toBe(51);
  expect(lineTotal(10, 300)).toBe(3);
});
it("applies discount before configured tax", () => {
  expect(totals([10000, 5000], 1000, 2000)).toEqual({
    subtotal: 15000,
    discount: 1500,
    net: 13500,
    vat: 2700,
    total: 16200,
  });
});
it("rejects hidden rounding, negatives and overflow", () => {
  expect(() => decimalUnits("1.0001", 3)).toThrow();
  expect(() => lineTotal(-1, 1000)).toThrow();
  expect(() => lineTotal(Number.MAX_SAFE_INTEGER, 1000000)).toThrow();
});
