import { expect, it } from "vitest";
import { parseText } from "./estimate.ts";
it("keeps thread fractions apart from quantity", () => {
  expect(
    parseText('Кран шаровой латунный 1/2" ВР-ВР PN40;4;шт')[0],
  ).toMatchObject({ quantityMilli: 4000 });
});
it("accepts fractional metres and explicit headers", () => {
  expect(
    parseText("Наименование;Количество;Ед.\nТруба PPR 20 мм PN20;12,5;м")[0],
  ).toMatchObject({ quantityMilli: 12500, unit: "m" });
});
it("rejects rows without quantities instead of assuming one", () => {
  expect(() => parseText('Кран шаровой 1/2"')).toThrow();
  expect(() => parseText("Труба;0;м")).toThrow();
});
