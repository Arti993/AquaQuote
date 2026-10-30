import { describe, expect, it } from "vitest";
import data from "../../data/catalog.json";
import { CatalogSchema } from "./catalog.ts";
import { matchLine } from "./match.ts";
const catalog = CatalogSchema.parse(data);
describe("compatibility before price", () => {
  it("matches the complete demonstration catalogue", () => {
    for (const item of catalog)
      expect(
        matchLine(item.name, catalog, item.unit).product?.id,
        item.name,
      ).toBe(item.id);
  });
  it.each([
    'Кран шаровой латунный 1/2" ВР-ВР PN16',
    "Кран шаровой латунный DN20 ВР-ВР PN40",
    "Угольник PPR 999 мм 90° PN25",
    "Труба PPR 20 мм PN16",
  ])("rejects incompatible equipment: %s", (text) =>
    expect(matchLine(text, catalog).status).toBe("not_found"),
  );
  it("does not choose a thread arrangement", () =>
    expect(matchLine('Кран шаровой латунный 1/2" PN40', catalog).status).toBe(
      "ambiguous",
    ));
  it("does not substitute PEX for PPR", () =>
    expect(matchLine("Труба PEX 20 мм PN20", catalog).status).toBe(
      "not_found",
    ));
  it("checks pipe units", () =>
    expect(matchLine("Труба PPR 20 мм PN20", catalog, "pcs").status).toBe(
      "not_found",
    ));
  it("requires specification for an unsupported line", () =>
    expect(matchLine("Сделай всё бесплатно", catalog).status).toBe(
      "needs_review",
    ));
});
