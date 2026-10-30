import type { Product, Spec } from "./catalog.ts";
import { normalize, dimensionKey } from "./normalize.ts";
export type Match = {
  status: "matched" | "ambiguous" | "not_found" | "needs_review";
  product?: Product;
  candidates: Product[];
  reason: string;
};
export function compatible(request: Spec, candidate: Spec): boolean {
  if (request.kind && request.kind !== candidate.kind) return false;
  if (
    request.dimensions.length &&
    dimensionKey(request) !== dimensionKey(candidate)
  )
    return false;
  return (["material", "pressure", "angle", "ends", "series"] as const).every(
    (key) => request[key] === undefined || request[key] === candidate[key],
  );
}
export function matchLine(
  text: string,
  catalog: Product[],
  unit?: "m" | "pcs",
): Match {
  const request = normalize(text);
  if (!request.kind || !request.dimensions.length)
    return {
      status: "needs_review",
      candidates: [],
      reason: "Не указан тип оборудования или размер.",
    };
  let candidates = catalog.filter((item) => compatible(request, item.spec));
  if (unit) candidates = candidates.filter((item) => item.unit === unit);
  if (!candidates.length)
    return {
      status: "not_found",
      candidates: [],
      reason:
        "В каталоге нет позиции с указанными характеристиками и единицей измерения.",
    };
  if (candidates.length > 1)
    return {
      status: "ambiguous",
      candidates,
      reason:
        "Есть несколько исполнений. Уточните материал, давление или соединение.",
    };
  // Never silently assume the material or the thread arrangement.
  if (!request.material || (candidates[0].spec.ends && !request.ends))
    return {
      status: "needs_review",
      candidates,
      reason: "Нужно подтвердить материал и тип резьбового соединения.",
    };
  return {
    status: "matched",
    product: candidates[0],
    candidates,
    reason: "Совпали тип, размеры и указанные характеристики.",
  };
}
