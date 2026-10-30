import { expect, it } from "vitest";
import { csvCell, quoteCsv, quoteDocx } from "./export.ts";
import { createQuote } from "../domain/quote.ts";
import { parseText } from "../domain/estimate.ts";
import { CatalogSchema } from "../domain/catalog.ts";
import data from "../../data/catalog.json";
it("neutralizes spreadsheet formulas", () => {
  expect(csvCell("=HYPERLINK(1)")).toBe('"\u0027=HYPERLINK(1)"');
  expect(csvCell('a"b')).toBe('"a""b"');
});
it("exports unresolved equipment without inventing a price", async () => {
  const quote = createQuote(
    "Объект",
    parseText("Труба PPR 999 мм PN20;1;м"),
    CatalogSchema.parse(data),
    "demo",
  );
  expect(quoteCsv(quote)).toContain("Не оценено: 1");
  const buffer = await quoteDocx(quote);
  expect(buffer.subarray(0, 2).toString()).toBe("PK");
});
