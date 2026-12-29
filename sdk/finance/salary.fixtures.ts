import type { Salary, SalaryFigures, SalaryList, SalaryStructure } from "@/types/SalaryTypes";

/** Sample salaries for the tests of the pages that read them. */

export const figures = (overrides: Partial<SalaryFigures> = {}): SalaryFigures => ({
  gross: 10_000_000,
  bonus: 0,
  employeePf: 600_000,
  voluntaryPf: 0,
  incomeTax: 800_000,
  professionalTax: 20_000,
  otherDeductions: 0,
  takeHome: 8_580_000,
  employerPf: 475_050,
  employerPension: 124_950,
  ...overrides,
});

export const structure: SalaryStructure = {
  earnings: [
    { kind: "basic", label: null, amount: 5_000_000 },
    { kind: "hra", label: null, amount: 2_500_000 },
    { kind: "special_allowance", label: null, amount: 2_500_000 },
  ],
  deductions: [
    { kind: "income_tax", label: null, amount: 800_000 },
    { kind: "professional_tax", label: null, amount: 20_000 },
  ],
  employeePf: 600_000,
  voluntaryPf: 0,
  isPensionMember: true,
  employerPf: null,
  employerPension: null,
};

const raised: SalaryStructure = {
  ...structure,
  earnings: [
    { kind: "basic", label: null, amount: 6_000_000 },
    { kind: "hra", label: null, amount: 5_000_000 },
  ],
  employeePf: 720_000,
};

export const yearFigures = figures({
  gross: 126_000_000,
  bonus: 15_000_000,
  employeePf: 7_900_000,
  incomeTax: 9_600_000,
  professionalTax: 240_000,
  takeHome: 123_260_000,
});

export const salary = (overrides: Partial<Salary> = {}): Salary => ({
  id: "s1",
  employer: "Acme",
  financialYear: "2026-27",
  startDate: "2026-04-01",
  endDate: null,
  structure,
  startFigures: figures(),
  revisions: [
    {
      id: "r1",
      effectiveFrom: "2026-10-01",
      note: "Appraisal",
      structure: raised,
      figures: figures({ gross: 11_000_000 }),
    },
  ],
  bonuses: [
    { id: "b1", type: "performance", label: null, date: "2026-09-30", amount: 15_000_000 },
  ],
  notes: null,
  current: raised,
  currentFigures: figures({ gross: 11_000_000 }),
  months: ["2026-04", "2026-05", "2026-10"].map((month) => ({
    ...figures(),
    month,
    hasChange: month === "2026-10",
  })),
  year: yearFigures,
  toDate: yearFigures,
  components: [{ kind: "basic", label: null, amount: 66_000_000 }],
  ...overrides,
});

export const salaryList = (...items: Salary[]): SalaryList => ({
  items,
  years: [...new Set(items.map(({ financialYear }) => financialYear))].map((financialYear) => ({
    financialYear,
    employers: items
      .filter((item) => item.financialYear === financialYear)
      .map(({ employer }) => employer),
    year: yearFigures,
    toDate: yearFigures,
  })),
});
