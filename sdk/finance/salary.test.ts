import {
  financialYearName,
  financialYearOf,
  financialYearRange,
  monthTotals,
  nextFinancialYear,
  structureOn,
  usualEmployeePf,
} from "@/sdk/finance/salary";
import type { Salary, SalaryStructure } from "@/types/SalaryTypes";

const structure = (basic: number): SalaryStructure => ({
  earnings: [
    { kind: "basic", label: null, amount: basic },
    { kind: "dearness_allowance", label: null, amount: 10_000 },
    { kind: "hra", label: null, amount: 20_000 },
  ],
  deductions: [{ kind: "professional_tax", label: null, amount: 200 }],
  employeePf: 6_000,
  voluntaryPf: 1_000,
  isPensionMember: true,
  employerPf: null,
  employerPension: null,
});

describe("financial years", () => {
  it("start on 1 April", () => {
    expect(financialYearOf("2026-03-31")).toBe("2025-26");
    expect(financialYearOf("2026-04-01")).toBe("2026-27");
    expect(financialYearRange("2026-27")).toEqual({ from: "2026-04-01", to: "2027-03-31" });
    expect(nextFinancialYear("2026-27")).toBe("2027-28");
    expect(financialYearName(2099)).toBe("2099-00");
  });
});

describe("a month of salary", () => {
  it("adds the earnings and takes off every deduction", () => {
    expect(monthTotals(structure(50_000))).toEqual({
      gross: 80_000,
      deducted: 7_200,
      takeHome: 72_800,
    });
  });

  it("works the usual PF out on basic pay and dearness allowance only", () => {
    // 12% of ₹600 is ₹72, in paise.
    expect(usualEmployeePf(structure(50_000).earnings)).toBe(7_200);
    // 12% of ₹123.45 is ₹14.81, paid as ₹15.
    expect(usualEmployeePf([{ kind: "basic", label: null, amount: 12_345 }])).toBe(1_500);
    expect(usualEmployeePf([{ kind: "hra", label: null, amount: 50_000 }])).toBe(0);
  });
});

describe("structureOn", () => {
  const [start, october, january] = [50_000, 60_000, 70_000].map(structure);
  const revision = (effectiveFrom: string, changed: SalaryStructure) => ({
    id: effectiveFrom,
    effectiveFrom,
    note: null,
    structure: changed,
    figures: {} as Salary["revisions"][number]["figures"],
  });
  const salary = {
    structure: start,
    revisions: [revision("2027-01-01", january), revision("2026-10-16", october)],
  };

  it.each([
    ["2026-04-01", start],
    ["2026-10-15", start],
    ["2026-10-16", october],
    ["2026-12-31", october],
    ["2027-03-31", january],
  ])("finds the pay in force on %s", (day, expected) => {
    expect(structureOn(salary, day)).toBe(expected);
  });
});
