import { describe, expect, it } from "vitest";
import { normalize, dimensionKey } from "./normalize.ts";
describe("plumbing normalization", () => {
  it.each([
    ['1/2"', 0.5],
    ['3/4"', 0.75],
    ['1 1/4"', 1.25],
    ['1 1/2"', 1.5],
  ])("keeps fraction %s atomic", (label, value) => {
    expect(
      normalize("Кран шаровой латунный " + label + " ВР-ВР PN40").dimensions,
    ).toEqual([{ value, unit: "inch" }]);
  });
  it("preserves mixed adapter sizes and their order", () => {
    expect(
      dimensionKey(normalize('Переходник PPR 20 мм x 1/2" ВР-ВР PN25')),
    ).toBe("20:mm/0.5:inch");
  });
  it("does not equate external diameter and DN", () => {
    expect(dimensionKey(normalize("Кран шаровой DN20 PN40"))).not.toBe(
      dimensionKey(normalize("Кран шаровой 20 мм PN40")),
    );
  });
  it("removes angle and pressure from dimensions", () => {
    expect(normalize("Угольник PPR 32 мм 90° PN25")).toMatchObject({
      kind: "elbow",
      material: "ppr",
      pressure: 25,
      angle: 90,
      dimensions: [{ value: 32, unit: "mm" }],
    });
  });
  it("keeps radiator series separate", () => {
    expect(normalize("Радиатор стальной тип22 500x1000 мм PN10")).toMatchObject(
      {
        series: "22",
        dimensions: [
          { value: 500, unit: "mm" },
          { value: 1000, unit: "mm" },
        ],
      },
    );
  });
});
