import { expect, it } from "vitest";
import data from "../../data/catalog.json";
import { CatalogSchema } from "./catalog.ts";
import { searchCatalog } from "./retrieval.ts";
const items = CatalogSchema.parse(data);
it("applies compatibility filters before ranking", () => {
  expect(searchCatalog("Труба PPR 20 мм PN16", items)).toEqual([]);
  const hits = searchCatalog('Кран шаровой латунный 1/2" ВР-ВР PN40', items);
  expect(hits).toHaveLength(1);
  expect(hits[0].item.spec.ends).toBe("FF");
});
