import { expect, it } from "vitest";
import data from "../../data/catalog.json";
import { CatalogSchema } from "./catalog.ts";
import { parseText } from "./estimate.ts";
import { createQuote, confirmLine, quoteTotals } from "./quote.ts";
const catalog = CatalogSchema.parse(data);
it("leaves ambiguous equipment unpriced until explicit confirmation", () => {
  const quote = createQuote(
    "Объект",
    parseText('Кран шаровой латунный 1/2" PN40;2;шт'),
    catalog,
    "demo",
  );
  expect(quoteTotals(quote).unresolved).toBe(1);
  const product = catalog.find(
    (item) => item.id === quote.lines[0].candidateIds[0],
  )!;
  confirmLine(quote, quote.lines[0].id, product);
  expect(quoteTotals(quote).total).toBe(product.priceKopecks * 2);
  expect(quote.audit.at(-1)?.action).toBe("confirmed");
});
it("snapshots prices and refuses an incompatible manual substitution", () => {
  const quote = createQuote(
    "Объект",
    parseText("Труба PPR 20 мм PN20;3;м"),
    catalog,
    "demo",
  );
  const oldPrice = quote.lines[0].product!.priceKopecks;
  const changed = structuredClone(catalog);
  changed[0].priceKopecks = 999;
  expect(quote.lines[0].product!.priceKopecks).toBe(oldPrice);
  expect(() =>
    confirmLine(
      quote,
      quote.lines[0].id,
      catalog.find((item) => item.spec.kind === "radiator")!,
    ),
  ).toThrow();
});

it("confirms from the saved candidate snapshot even after the supplier price changes", () => {
  const quote = createQuote(
    "Объект",
    parseText('Кран шаровой латунный 1/2" PN40;1;шт'),
    catalog,
    "demo",
  );
  const saved = quote.lines[0].candidates[0];
  const changed = { ...saved, priceKopecks: 999999 };
  confirmLine(quote, quote.lines[0].id, changed);
  expect(quote.lines[0].product!.priceKopecks).toBe(saved.priceKopecks);
});
