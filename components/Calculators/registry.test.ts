import { existsSync } from "node:fs";
import path from "node:path";
import { ENGINE_CALCULATORS } from "./registry";
import { CALCULATOR_CONTENT } from "./content";
import { CALCULATOR_CATALOG } from "@/constants/calculatorCatalog";
import { defaultValues } from "@/components/Calculator/Engine/useFieldValues";

const ids = Object.keys(ENGINE_CALCULATORS);

describe("engine calculators", () => {
  it("has page copy, a catalog entry and a route for every calculator", () => {
    for (const id of ids) {
      const content = CALCULATOR_CONTENT[id];
      expect({ id, hasContent: !!content }).toEqual({ id, hasContent: true });
      expect(
        CALCULATOR_CATALOG.some((entry) => entry.path === content.path),
      ).toBe(true);
      expect(
        existsSync(path.join(__dirname, "../../app", content.path, "page.tsx")),
      ).toBe(true);
      expect(content.faqs.length).toBeGreaterThan(0);
      expect(content.learn.length).toBeGreaterThan(0);
    }
  });

  it.each(ids)(
    "%s produces a finite answer from its defaults, in rupees and dollars",
    (id) => {
      const definition = ENGINE_CALCULATORS[id];
      for (const isINR of [true, false]) {
        const result = definition.compute(
          defaultValues(definition.fields, isINR),
        );
        expect("error" in result ? result.error : null).toBeNull();
        if ("error" in result) continue;
        const { value } = result.headline;
        expect(typeof value === "string" || Number.isFinite(value)).toBe(true);
        for (const stat of result.stats ?? []) {
          expect(
            typeof stat.value === "string" || Number.isFinite(stat.value),
          ).toBe(true);
        }
        for (const row of result.table?.rows ?? []) {
          for (const column of result.table!.columns) {
            expect(Number.isFinite(Number(row[column.key]))).toBe(true);
          }
        }
      }
    },
  );

  it("keeps every default inside its field's range and chips in range", () => {
    for (const definition of Object.values(ENGINE_CALCULATORS)) {
      for (const field of definition.fields) {
        if (field.kind !== "number") continue;
        expect({
          field: `${definition.id}.${field.key}`,
          ok: field.default >= field.min && field.default <= field.max,
        }).toEqual({
          field: `${definition.id}.${field.key}`,
          ok: true,
        });
        for (const chip of field.chips ?? []) {
          expect({
            chip: `${definition.id}.${field.key}:${chip}`,
            ok: chip >= field.min && chip <= field.max,
          }).toEqual({
            chip: `${definition.id}.${field.key}:${chip}`,
            ok: true,
          });
        }
      }
    }
  });

  it("explains instead of answering when a required input is empty", () => {
    const ppf = ENGINE_CALCULATORS.ppf;
    const values = { ...defaultValues(ppf.fields, true), deposit: 0 };
    expect(ppf.compute(values)).toEqual({
      error: expect.stringMatching(/yearly deposit/),
    });
  });
});
