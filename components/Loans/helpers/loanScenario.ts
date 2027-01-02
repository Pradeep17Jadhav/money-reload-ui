import dayjs from "dayjs";
import type { AuthedRequest } from "@/services/finance/records";
import { getCalculationsByIds } from "@/services/loan/calculations";
import { CalculationType } from "@/types/Loan/CalculationTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type { Loan } from "@/types/FinanceTypes";

/** The calculator family each loan type is opened in. Anything else opens as a home loan. */
const CALCULATION_TYPE_BY_LOAN_TYPE: Record<string, CalculationType> = {
  home: CalculationType.HOME,
  vehicle: CalculationType.CAR,
  personal: CalculationType.PERSONAL,
};

/** Whole months between a loan's start and end date. */
const monthsBetween = (startDate: string, endDate: string): number =>
  dayjs(endDate).diff(dayjs(startDate), "month");

/**
 * A loan recorded by hand, read as the scenario the calculator opens.
 *
 * Such a loan keeps no schedule of its own, so only its terms carry over: amount, rate, start and
 * tenure. The scenario has no id. That is the signal that nothing is saved back to it: the
 * calculator shows the schedule, and a month edited there stays on screen only.
 *
 * Null when the loan lacks a principal, a rate or a tenure the calculator can use.
 */
export const scenarioFromLoan = (loan: Loan): SavedLoanCalculation | null => {
  // A loan without fixed instalments has no schedule to work out.
  if (loan.isFlexible || loan.principal === null || loan.principal <= 0 || loan.interestRate === null) {
    return null;
  }

  const tenureMonths =
    loan.tenureMonths ??
    (loan.endDate === null ? 0 : monthsBetween(loan.startDate, loan.endDate));

  if (tenureMonths <= 0) {
    return null;
  }

  return {
    id: "",
    name: loan.title,
    description: null,
    calculationType: CALCULATION_TYPE_BY_LOAN_TYPE[loan.loanType] ?? CalculationType.HOME,
    currency: "INR",
    loan: {
      loanAmount: loan.principal,
      rateOfInterest: loan.interestRate,
      tenure: { years: Math.floor(tenureMonths / 12), months: tenureMonths % 12 },
      startMonth: loan.startDate.slice(0, 7),
    },
    prepayments: [],
    monthChanges: [],
    createdAt: loan.createdAt,
    updatedAt: loan.updatedAt,
  };
};

/**
 * The scenario a loan opens in the calculator.
 *
 * An imported loan reads its saved calculation, which carries its rate changes, prepayments and
 * EMI changes. A loan recorded by hand has none of those, so it opens on its terms alone.
 *
 * Null when the saved calculation is gone or belongs to somebody else, which the server answers
 * as not found; the caller says so rather than opening an empty calculator.
 */
export const scenarioForLoan = async (
  request: AuthedRequest,
  loan: Loan,
): Promise<SavedLoanCalculation | null> => {
  if (typeof loan.loanCalculationId === "string" && loan.loanCalculationId.length > 0) {
    const found = await getCalculationsByIds(request, [loan.loanCalculationId]);

    return found[loan.loanCalculationId] ?? null;
  }

  return scenarioFromLoan(loan);
};
