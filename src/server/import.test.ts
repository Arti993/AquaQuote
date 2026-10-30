import { expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseFile } from "./import.ts";
it("reads all equipment sheets while ignoring cover sheets", async () => {
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.aoa_to_sheet([["Объект"]]),
    "Cover",
  );
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.aoa_to_sheet([
      ["Наименование", "Количество", "Ед."],
      ["Труба PPR 20 мм PN20", 2.5, "м"],
    ]),
    "Pipes",
  );
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.aoa_to_sheet([
      ["Name", "Qty", "Unit"],
      ['Кран шаровой латунный 1/2" ВР-ВР PN40', 3, "pcs"],
    ]),
    "Valves",
  );
  const rows = await parseFile(
    "estimate.xlsx",
    XLSX.write(book, { type: "buffer", bookType: "xlsx" }),
  );
  expect(rows).toHaveLength(2);
  expect(rows[0].quantityMilli).toBe(2500);
});
it("rejects renamed binary content and unsupported files", async () => {
  await expect(
    parseFile("attack.txt", Buffer.from([1, 0, 2])),
  ).rejects.toThrow();
  await expect(parseFile("macro.exe", Buffer.from("x"))).rejects.toThrow();
});

it("preserves quantities from real Word table cells", async () => {
  const { Document, Packer, Table, TableRow, TableCell, Paragraph } =
    await import("docx");
  const grid = [
    ["Наименование", "Количество", "Ед."],
    ["Труба PPR 20 мм PN20", "12,5", "м"],
  ];
  const doc = new Document({
    sections: [
      {
        children: [
          new Table({
            rows: grid.map(
              (row) =>
                new TableRow({
                  children: row.map(
                    (text) =>
                      new TableCell({ children: [new Paragraph(text)] }),
                  ),
                }),
            ),
          }),
        ],
      },
    ],
  });
  const rows = await parseFile("estimate.docx", await Packer.toBuffer(doc));
  expect(rows).toHaveLength(1);
  expect(rows[0].quantityMilli).toBe(12500);
});
