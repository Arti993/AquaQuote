import { z } from "zod";
export const KINDS = [
  "pipe_ppr",
  "pipe_pex",
  "ball_valve",
  "check_valve",
  "mesh_filter",
  "elbow",
  "tee",
  "coupling",
  "adapter",
  "radiator",
  "mixer",
  "pump",
] as const;
export type Kind = (typeof KINDS)[number];
export const SpecSchema = z.object({
  kind: z.enum(KINDS).optional(),
  dimensions: z
    .array(
      z.object({
        value: z.number().positive(),
        unit: z.enum(["mm", "inch", "dn"]),
      }),
    )
    .max(4),
  material: z.enum(["ppr", "pex", "brass", "steel", "stainless"]).optional(),
  pressure: z.number().positive().max(1000).optional(),
  angle: z.number().positive().max(180).optional(),
  ends: z.enum(["FF", "MF", "MM"]).optional(),
  series: z.string().max(32).optional(),
});
export type Spec = z.infer<typeof SpecSchema>;
export const ProductSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/),
  name: z.string().min(1).max(400),
  unit: z.enum(["m", "pcs"]),
  priceKopecks: z.number().int().positive().max(1_000_000_000),
  spec: SpecSchema,
});
export type Product = z.infer<typeof ProductSchema>;
export const CatalogSchema = z
  .array(ProductSchema)
  .min(1)
  .max(5000)
  .superRefine((items, ctx) => {
    if (new Set(items.map((item) => item.id)).size !== items.length)
      ctx.addIssue({
        code: "custom",
        message: "Duplicate product identifiers",
      });
  });
export const KIND_LABELS: Record<Kind, string> = {
  pipe_ppr: "Трубы PPR",
  pipe_pex: "Трубы PEX",
  ball_valve: "Шаровые краны",
  check_valve: "Обратные клапаны",
  mesh_filter: "Фильтры",
  elbow: "Угольники",
  tee: "Тройники",
  coupling: "Муфты",
  adapter: "Переходники",
  radiator: "Радиаторы",
  mixer: "Смесители",
  pump: "Насосы",
};
