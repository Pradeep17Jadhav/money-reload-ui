import { DEFINITIONS } from "./definitions";
import type { CalculatorId } from "./definitions";
import {
  formatMonths,
  formatValue,
  run,
  sanitiseInput,
  tidyAmount,
  toRaw,
  validate,
} from "./engine";

const formatAmount = (amount: number) => `₹${amount}`;

describe("quick calculator definitions", () => {
  const ids = Object.keys(DEFINITIONS) as CalculatorId[];

  it.each(ids)("%s computes a finite headline from its defaults", (id) => {
    const definition = DEFINITIONS[id];
    const outcome = run(definition, toRaw(definition.defaults));

    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(Number.isFinite(outcome.result.headline.value)).toBe(true);
    for (const stat of outcome.result.stats ?? []) {
      expect(Number.isFinite(stat.value)).toBe(true);
    }
  });

  it.each(ids)("%s has a default for every field, inside its range", (id) => {
    const definition = DEFINITIONS[id];
    for (const field of definition.fields) {
      expect(definition.defaults).toHaveProperty(field.key);
      if (field.kind === "number") {
        expect(definition.defaults[field.key]).toBeGreaterThanOrEqual(field.min);
        expect(definition.defaults[field.key]).toBeLessThanOrEqual(field.max);
      }
    }
    expect(validate(definition, toRaw(definition.defaults))).toBeNull();
  });

  it("reports an out-of-range field instead of computing", () => {
    const outcome = run(DEFINITIONS.ppf, { ...toRaw(DEFINITIONS.ppf.defaults), deposit: "100" });
    expect(outcome).toEqual({
      ok: false,
      message: "Yearly investment should be between 500 and 1,50,000.",
    });
  });

  it("reports an empty field", () => {
    const outcome = run(DEFINITIONS.gst, { ...toRaw(DEFINITIONS.gst.defaults), amount: "" });
    expect(outcome.ok).toBe(false);
  });

  it("passes a scheme's own refusal through as the message", () => {
    const outcome = run(DEFINITIONS["credit-card-payoff"], {
      balance: "100000",
      apr: "36",
      payment: "2000",
    });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.message).toMatch(/does not cover the interest/);
  });

  it("matches the SDK figure for PPF", () => {
    const outcome = run(DEFINITIONS.ppf, toRaw(DEFINITIONS.ppf.defaults));
    expect(outcome.ok && outcome.result.headline.value).toBe(4068209);
  });

  it("switches GST between adding and removing", () => {
    const add = run(DEFINITIONS.gst, { mode: "0", amount: "1000", rate: "18" });
    const remove = run(DEFINITIONS.gst, { mode: "1", amount: "1180", rate: "18" });
    expect(add.ok && Math.round(add.result.headline.value)).toBe(1180);
    expect(remove.ok && Math.round(remove.result.headline.value)).toBe(1000);
  });
});

describe("engine helpers", () => {
  it("sanitises typed amounts and rates", () => {
    expect(sanitiseInput("1,50,000", false)).toBe("150000");
    expect(sanitiseInput("007", false)).toBe("7");
    expect(sanitiseInput("7.125", true)).toBe("7.12");
    expect(sanitiseInput("7.1.5", true)).toBe("7.15");
    expect(sanitiseInput("abc", true)).toBe("");
  });

  it("formats months as years and months", () => {
    expect(formatMonths(0)).toBe("0 mos");
    expect(formatMonths(1)).toBe("1 mo");
    expect(formatMonths(12)).toBe("1 yr");
    expect(formatMonths(29)).toBe("2 yrs 5 mos");
  });

  it("formats each value type", () => {
    expect(formatValue(1234.6, "amount", formatAmount)).toBe("₹1235");
    expect(formatValue(7.1, "percent", formatAmount)).toBe("7.10%");
    expect(formatValue(2.5, "multiple", formatAmount)).toBe("2.50×");
    expect(formatValue(15, "years", formatAmount)).toBe("15 years");
    expect(formatValue(Number.NaN, "amount", formatAmount)).toBe("—");
  });

  it("rounds slider amounts to two significant figures", () => {
    expect(tidyAmount(123456)).toBe(120000);
    expect(tidyAmount(987)).toBe(990);
    expect(tidyAmount(4321)).toBe(4300);
  });
});
