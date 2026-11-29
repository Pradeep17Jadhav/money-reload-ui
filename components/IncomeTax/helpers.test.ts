import {
  calculateOtherTaxes,
  getApplicableTaxSlabs,
  getTotalTaxFromApplicableTaxSlabs,
  getTotalTaxFromOtherTaxes,
} from "@/components/IncomeTax/helpers";
import { projectIncomeTaxScenario } from "@/components/IncomeTax/helpers/incomeTaxScenario";
import type { Budget, TaxType } from "@/types/ConfigTypes";
import type { SavedIncomeTaxCalculation } from "@/types/IncomeTax/CalculationTypes";

const SLABS = [
  { incomeFrom: 0, incomeTo: 500_000, taxInPercent: 0 },
  { incomeFrom: 500_000, incomeTo: 1_000_000, taxInPercent: 10 },
  { incomeFrom: 1_000_000, incomeTo: -1, taxInPercent: 20 },
];

describe("getApplicableTaxSlabs", () => {
  it.each([
    [0, []],
    [500_000, []],
    [
      750_000,
      [{ incomeFrom: 500_000, incomeTo: 750_000, taxInPercent: 10, applicableTax: 25_000 }],
    ],
    [1_000_000, [{ incomeFrom: 500_000, incomeTo: 1_000_000, taxInPercent: 10, applicableTax: 50_000 }]],
    [
      1_500_000,
      [
        { incomeFrom: 500_000, incomeTo: 1_000_000, taxInPercent: 10, applicableTax: 50_000 },
        { incomeFrom: 1_000_000, incomeTo: 1_500_000, taxInPercent: 20, applicableTax: 100_000 },
      ],
    ],
  ])("walks the bands for an income of %i", (income, expected) => {
    expect(getApplicableTaxSlabs(income as number, SLABS)).toEqual(expected);
  });

  it("lets the open-ended last band absorb anything past the printed maximum", () => {
    const slabs = getApplicableTaxSlabs(50_000_000, SLABS);

    expect(slabs[slabs.length - 1]).toEqual({
      incomeFrom: 1_000_000,
      incomeTo: 50_000_000,
      taxInPercent: 20,
      applicableTax: 9_800_000,
    });
  });

  it("drops a band that has zero tax, even when income passes through it", () => {
    const zeroMiddle = [
      { incomeFrom: 0, incomeTo: 500_000, taxInPercent: 0 },
      { incomeFrom: 500_000, incomeTo: 1_000_000, taxInPercent: 0 },
      { incomeFrom: 1_000_000, incomeTo: -1, taxInPercent: 20 },
    ];

    expect(getApplicableTaxSlabs(750_000, zeroMiddle)).toEqual([]);
    expect(getApplicableTaxSlabs(1_100_000, zeroMiddle)).toEqual([
      {
        incomeFrom: 1_000_000,
        incomeTo: 1_100_000,
        taxInPercent: 20,
        applicableTax: 20_000,
      },
    ]);
  });
});

describe("getTotalTaxFromApplicableTaxSlabs", () => {
  it("sums the tax in each applicable band", () => {
    expect(getTotalTaxFromApplicableTaxSlabs(getApplicableTaxSlabs(1_500_000, SLABS))).toBe(
      150_000
    );
  });

  it("is zero when no band was applicable", () => {
    expect(getTotalTaxFromApplicableTaxSlabs([])).toBe(0);
  });
});

describe("calculateOtherTaxes", () => {
  it("charges a percentage of the base tax", () => {
    const taxes: TaxType[] = [
      { name: "Health and education cess", type: "percent", value: 4 },
      { name: "Secondary higher education cess", type: "percent", value: 1 },
    ];

    expect(calculateOtherTaxes(100_000, taxes)).toEqual([
      { name: "Health and education cess", taxPercent: 4, applicableTax: 4_000 },
      { name: "Secondary higher education cess", taxPercent: 1, applicableTax: 1_000 },
    ]);
  });

  it("skips a percent with no value, and a zero percent", () => {
    const taxes: TaxType[] = [
      { name: "Unset", type: "percent" },
      { name: "Zero", type: "percent", value: 0 },
      { name: "Real", type: "percent", value: 2 },
    ];

    expect(calculateOtherTaxes(10_000, taxes)).toEqual([
      { name: "Real", taxPercent: 2, applicableTax: 200 },
    ]);
  });

  it("produces nothing for a slab-based tax, as the implementation currently stands", () => {
    /*
     * Characterisation rather than an endorsement: the `slabs` branch in the source is empty,
     * so a tax declared with slabs contributes nothing at all — including a zero `taxPercent`
     * entry — where a reader might reasonably expect a charge.
     */
    const taxes: TaxType[] = [
      {
        name: "Surcharge",
        type: "slabs",
        value: 10,
        slabs: [{ incomeFrom: 0, incomeTo: 1_000_000, taxInPercent: 5 }],
      },
    ];

    expect(calculateOtherTaxes(100_000, taxes)).toEqual([]);
  });

  it("leaves an unknown tax type out", () => {
    expect(calculateOtherTaxes(100_000, [{ name: "Flat fee", type: "fixed", value: 500 }])).toEqual(
      []
    );
  });
});

describe("getTotalTaxFromOtherTaxes", () => {
  it("sums the charges, and is zero for none", () => {
    expect(
      getTotalTaxFromOtherTaxes([
        { name: "Cess", taxPercent: 4, applicableTax: 4_000 },
        { name: "Surcharge", taxPercent: 10, applicableTax: 10_000 },
      ])
    ).toBe(14_000);
    expect(getTotalTaxFromOtherTaxes([])).toBe(0);
  });
});

/** A complete budget, so a missing field cannot quietly read as NaN. */
const budget = (overrides: Partial<Budget> = {}): Budget => ({
  year: 2026,
  financialYear: "2025-26",
  assessmentYear: "2026-27",
  name: "Budget 2026",
  regime: "Old",
  applyMarginalRelief: false,
  rebate: { amount: 0, type: "up to" },
  standardDeduction: { amount: 75_000, type: "salaried" },
  taxes: [],
  slabs: SLABS.map((slab) => ({ ...slab, taxInPercent: slab.taxInPercent === 10 ? 5 : slab.taxInPercent })),
  ...overrides,
});

const scenario = (
  overrides: Partial<SavedIncomeTaxCalculation> = {}
): SavedIncomeTaxCalculation => ({
  id: "scenario-1",
  name: "FY25-26 salaried",
  description: null,
  assessmentYear: "2026-27",
  financialYear: "2025-26",
  regime: "OLD",
  annualIncome: 150_000_000,
  useStandardDeduction: true,
  additionalIncome: [],
  createdAt: "2026-10-07T08:13:49.103Z",
  updatedAt: "2026-10-07T08:13:49.103Z",
  ...overrides,
});

describe("two regimes against genuinely different slabs", () => {
  const oldBudget = budget();

  const newBudget = budget({
    regime: "New",
    slabs: [
      { incomeFrom: 0, incomeTo: 400_000, taxInPercent: 0 },
      { incomeFrom: 400_000, incomeTo: 800_000, taxInPercent: 5 },
      { incomeFrom: 800_000, incomeTo: 1_200_000, taxInPercent: 10 },
      { incomeFrom: 1_200_000, incomeTo: 1_600_000, taxInPercent: 15 },
      { incomeFrom: 1_600_000, incomeTo: -1, taxInPercent: 25 },
    ],
  });

  it("quotes each scenario against its own regime's bands", () => {
    const oldTax = projectIncomeTaxScenario(scenario({ regime: "OLD" }), [oldBudget, newBudget]);
    const newTax = projectIncomeTaxScenario(scenario({ regime: "NEW" }), [oldBudget, newBudget]);

    // Both get the same Rs 75,000 deduction from the same Rs 15,00,000 income. Old bands give
    // Rs 1,10,000; the wider nil band and lower middle rates of the new regime give Rs 93,750.
    expect(oldTax?.tax).toBe(11_000_000);
    expect(newTax?.tax).toBe(9_375_000);
    expect(newTax?.tax).not.toBe(oldTax?.tax);
  });

  it("does not claim an answer when only the other regime's budget is configured", () => {
    expect(projectIncomeTaxScenario(scenario({ regime: "NEW" }), [oldBudget])).toBeNull();
  });
});

describe("the marginal-relief boundary", () => {
  const reliefBudget = budget({
    standardDeduction: { amount: 0, type: "salaried" },
    rebate: { amount: 700_000, type: "up to" },
    applyMarginalRelief: true,
    slabs: [
      { incomeFrom: 0, incomeTo: 300_000, taxInPercent: 0 },
      { incomeFrom: 300_000, incomeTo: 600_000, taxInPercent: 5 },
      { incomeFrom: 600_000, incomeTo: -1, taxInPercent: 10 },
    ],
  });

  const incomeAt = (rupees: number) =>
    scenario({
      annualIncome: rupees * 100,
      useStandardDeduction: false,
    });

  it("rebates the whole liability at the rebate ceiling", () => {
    // Rs 15,000 in the 5% band plus Rs 10,000 in the 10% band, all rebated at Rs 7,00,000.
    expect(projectIncomeTaxScenario(incomeAt(700_000), [reliefBudget])?.tax).toBe(0);
  });

  it("caps the tax at the income over the ceiling immediately above it", () => {
    // Slab tax is Rs 26,000 but only Rs 10,000 is over the ceiling, so relief is Rs 16,000.
    const projection = projectIncomeTaxScenario(incomeAt(710_000), [reliefBudget]);

    expect(projection?.tax).toBe(1_000_000);
  });

  it("gives no relief once the slab tax falls below the income over the ceiling", () => {
    // Rs 45,000 of slab tax against Rs 2,00,000 over the ceiling: the tax stands.
    expect(projectIncomeTaxScenario(incomeAt(900_000), [reliefBudget])?.tax).toBe(4_500_000);
  });

  it("charges the full slab tax when relief is switched off", () => {
    const withoutRelief = budget({ ...reliefBudget, applyMarginalRelief: false });

    expect(projectIncomeTaxScenario(incomeAt(710_000), [withoutRelief])?.tax).toBe(2_600_000);
  });

  it("treats additional income as part of the same taxable figure for relief", () => {
    const withSideIncome = incomeAt(700_000);
    withSideIncome.additionalIncome = [{ source: "Freelance", amount: 1_000_000 }];

    // Rs 10,000 of side income pushes the combined taxable income past the ceiling; relief can
    // only bring the tax back down to that Rs 10,000, not to zero.
    expect(projectIncomeTaxScenario(withSideIncome, [reliefBudget])?.tax).toBe(1_000_000);
  });
});
