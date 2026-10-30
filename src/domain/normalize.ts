import type { Spec, Kind } from "./catalog.ts";
const kinds: Array<[RegExp, Kind]> = [
  [/труб.*(?:ppr|ппр|полипроп)|(?:ppr|ппр).*труб|ppr pipe/i, "pipe_ppr"],
  [/труб.*(?:pex|пэкс|сшит)|pex pipe/i, "pipe_pex"],
  [/кран.*шаров|шаров.*кран|ball valve/i, "ball_valve"],
  [/клапан.*обрат|обрат.*клапан|check valve/i, "check_valve"],
  [/фильтр.*(?:кос|сетч)|(?:кос|сетч).*фильтр|mesh filter/i, "mesh_filter"],
  [/угольник|отвод|elbow/i, "elbow"],
  [/тройник|tee/i, "tee"],
  [/переходник|адаптер|adapter/i, "adapter"],
  [/муфта|coupling/i, "coupling"],
  [/радиатор|radiator/i, "radiator"],
  [/смесител|mixer/i, "mixer"],
  [/насос|pump/i, "pump"],
];
export function normalize(text: string): Spec {
  let s = text.toLowerCase().replace(/ё/g, "е").replace(/,/g, ".");
  const kind = kinds.find(([re]) => re.test(s))?.[1];
  const material = /ppr|ппр|полипроп/.test(s)
    ? "ppr"
    : /pex|пэкс|сшит/.test(s)
      ? "pex"
      : /латун|brass/.test(s)
        ? "brass"
        : /нержав|stainless/.test(s)
          ? "stainless"
          : /сталь|стальн|steel/.test(s)
            ? "steel"
            : undefined;
  const pressure = s.match(/(?:pn|пн)\s*(\d+(?:\.\d+)?)/i);
  const angle = s.match(/(\d{1,3})\s*(?:°|град|deg)/i);
  const series = s.match(/(?:тип|type)\s*(\d+)/i);
  const ends = /вр\s*[-/]\s*вр|ff/i.test(s)
    ? "FF"
    : /нр\s*[-/]\s*нр|mm\b/i.test(s)
      ? "MM"
      : /(?:нр\s*[-/]\s*вр|вр\s*[-/]\s*нр)|mf/i.test(s)
        ? "MF"
        : undefined;
  s = s.replace(
    /(?:pn|пн)\s*\d+(?:\.\d+)?|(?:тип|type)\s*\d+|\d{1,3}\s*(?:°|град[а-я]*|deg)/gi,
    " ",
  );
  // An inch fraction is a single dimension, never two millimetre dimensions.
  const dimensions: Spec["dimensions"] = [];
  const re =
    /(?:dn|ду)\s*(\d+(?:\.\d+)?)|(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)\s*(?:"|″|дюйм[a-я]*|in\b)?|(\d+(?:\.\d+)?)\s*(?:"|″|дюйм[a-я]*|in\b)|(\d+(?:\.\d+)?)/gi;
  for (const match of s.matchAll(re)) {
    if (match[1]) dimensions.push({ value: Number(match[1]), unit: "dn" });
    else if (match[3])
      dimensions.push({
        value: Number(match[2] ?? 0) + Number(match[3]) / Number(match[4]),
        unit: "inch",
      });
    else if (match[5])
      dimensions.push({ value: Number(match[5]), unit: "inch" });
    else if (match[6]) dimensions.push({ value: Number(match[6]), unit: "mm" });
  }
  return {
    kind,
    dimensions,
    material,
    pressure: pressure ? Number(pressure[1]) : undefined,
    angle: angle ? Number(angle[1]) : undefined,
    ends,
    series: series?.[1],
  };
}
export function dimensionKey(spec: Pick<Spec, "dimensions">): string {
  return spec.dimensions.map((d) => String(d.value) + ":" + d.unit).join("/");
}
