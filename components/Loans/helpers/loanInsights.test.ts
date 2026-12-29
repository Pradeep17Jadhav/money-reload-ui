import { toPaise } from "@/components/Common/LoanCalculator/helpers/calculationPayload";
import { buildSchedule } from "@/components/Loans/helpers/loanProjection";
import {
  outstandingBalanceSeries,
  principalAndInterest,
  summariseLoanChanges,
} from "@/components/Loans/helpers/loanInsights";
import { calculateEmi } from "@/sdk/finance/loan";
import {
  CalculationPrepaymentInterval,
  CalculationType,
} from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

/** A ₹10,000 loan at 12% for one year, unless a test says otherwise. */
const scenario = (patch: Partial<SavedLoanCalculation> = {}): SavedLoanCalculation => ({
  id: "calc-1",
  name: "Car loan",
  description: null,
  calculationType: CalculationType.CAR,
  currency: "INR",
  loan: {
    loanAmount: 1000000,
    rateOfInterest: 12,
    tenure: { years: 1, months: 0 },
    startMonth: "2025-01",
  },
  prepayments: [],
  monthChanges: [],
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
  ...patch,
});

describe("summariseLoanChanges", () => {
  it("reports no changes for a loan left on its original terms", () => {
    const summary = summariseLoanChanges(scenario());

    expect(summary).not.toBeNull();
    expect(summary?.hasChanges).toBe(false);
    expect(summary?.rateChanges).toEqual([]);
    expect(summary?.emiChanges).toEqual([]);
    expect(summary?.prepayments).toEqual({ count: 0, total: 0 });
    expect(summary?.interestSaved).toBe(0);
    expect(summary?.tenure).toEqual({ originalMonths: 12, actualMonths: 12 });
  });

  it("lists a rate change from the month it takes effect, with the rate before and after", () => {
    const summary = summariseLoanChanges(
      scenario({ monthChanges: [{ monthIndex: 6, rateOfInterest: 10 }] }),
    );

    expect(summary?.hasChanges).toBe(true);
    expect(summary?.rateChanges).toEqual([{ month: "2025-07", from: 12, to: 10 }]);
    // A lower rate from July on costs less interest than the original terms.
    expect(summary?.interestSaved).toBeGreaterThan(0);
  });

  it("does not list a rate change that restates the rate already in force", () => {
    const summary = summariseLoanChanges(
      scenario({ monthChanges: [{ monthIndex: 2, rateOfInterest: 12 }] }),
    );

    expect(summary?.hasChanges).toBe(false);
    expect(summary?.rateChanges).toEqual([]);
  });

  it("lists an EMI change against the instalment in force before it", () => {
    const summary = summariseLoanChanges(
      scenario({ monthChanges: [{ monthIndex: 3, emi: 150000 }] }),
    );

    // The untouched EMI for this loan, in paise, as the calculator states it.
    const emiBefore = toPaise(calculateEmi(10000, 12, 12));

    expect(summary?.emiChanges).toEqual([{ month: "2025-04", from: emiBefore, to: 150000 }]);
    // A larger instalment clears the loan sooner.
    expect(summary?.tenure.actualMonths).toBeLessThan(summary?.tenure.originalMonths ?? 0);
  });

  it("counts prepaid months and totals what was prepaid", () => {
    const summary = summariseLoanChanges(
      scenario({
        prepayments: [
          {
            amount: 100000,
            startMonth: "2025-03",
            interval: CalculationPrepaymentInterval.ONE_TIME,
          },
        ],
      }),
    );

    expect(summary?.hasChanges).toBe(true);
    expect(summary?.prepayments).toEqual({ count: 1, total: 100000 });
    expect(summary?.interestSaved).toBeGreaterThan(0);
  });

  it("returns null for a scenario that cannot be scheduled", () => {
    expect(
      summariseLoanChanges(
        scenario({
          loan: { loanAmount: 0, rateOfInterest: 12, tenure: { years: 1, months: 0 }, startMonth: "2025-01" },
        }),
      ),
    ).toBeNull();
  });
});

describe("outstandingBalanceSeries", () => {
  it("is empty when there is nothing to draw", () => {
    expect(outstandingBalanceSeries([])).toEqual({ months: [], balances: [] });
  });

  it("falls from the loan amount to zero over the life of one loan", () => {
    const { months, balances } = outstandingBalanceSeries([scenario()]);

    expect(months).toHaveLength(12);
    expect(months[0]).toEqual(new Date(2025, 0, 1));
    expect(balances[balances.length - 1]).toBe(0);
    for (let index = 1; index < balances.length; index += 1) {
      expect(balances[index]).toBeLessThanOrEqual(balances[index - 1] ?? 0);
    }
  });

  it("adds loans together month by month, and holds a later loan back until it starts", () => {
    const first = scenario({ id: "a" });
    const second = scenario({ id: "b", loan: { loanAmount: 1000000, rateOfInterest: 12, tenure: { years: 1, months: 0 }, startMonth: "2025-07" } });

    const { months, balances } = outstandingBalanceSeries([first, second]);
    const firstRows = buildSchedule(first)?.monthlyRows ?? [];
    const secondRows = buildSchedule(second)?.monthlyRows ?? [];

    // January 2025 to June 2026: the second loan starts in July 2025 and ends in June 2026.
    expect(months).toHaveLength(18);
    expect(balances[0]).toBe(toPaise(firstRows[0]?.balance ?? -1));
    // July 2025: the first loan's sixth balance and the second loan's first.
    expect(balances[6]).toBe(
      toPaise(firstRows[6]?.balance ?? -1) + toPaise(secondRows[0]?.balance ?? -1),
    );
  });
});

describe("principalAndInterest", () => {
  it("sums to the loan amount as principal, with the interest on top", () => {
    const split = principalAndInterest([scenario()]);
    const interest = toPaise(buildSchedule(scenario())?.schedule.totals.interestPaid ?? -1);

    // Rounded row by row, so allow for a rupee's worth of drift either way.
    expect(split.principal).toBeCloseTo(1000000, -2);
    expect(split.interest).toBe(interest);
    expect(split.interest).toBeGreaterThan(0);
  });

  it("counts prepayments as principal, not as interest", () => {
    const plain = principalAndInterest([scenario()]);
    const prepaid = principalAndInterest([
      scenario({
        prepayments: [
          { amount: 100000, startMonth: "2025-03", interval: CalculationPrepaymentInterval.ONE_TIME },
        ],
      }),
    ]);

    expect(prepaid.principal).toBeCloseTo(1000000, -2);
    expect(prepaid.interest).toBeLessThan(plain.interest);
  });
});
