import dayjs from "dayjs";
import {
  Destination,
  LoanStatus,
  PaymentMode,
  RecurrenceFrequency,
} from "@/types/FinanceTypes";
import type { Loan } from "@/types/FinanceTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import { projectLoanCalculationMonth } from "@/components/Loans/helpers/loanProjection";

/**
 * One loan's instalment for a named month, as a request body for `POST /expenses`.
 *
 * A linked expense carries no `amount`, `category` or `installmentType` — all three are derived
 * from the loan on every read, so sending them would be refused. What is sent is the link, the
 * month it was paid, and the facts the loan cannot answer: the mode and that it was essential.
 */
export const installmentPayloadsForMonth = (
  loans: Loan[],
  calculations: Record<string, SavedLoanCalculation>,
  month: string
): { loanId: string; payload: Record<string, unknown> }[] => {
  const monthStart = dayjs(`${month}-01`);
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  const lastDay = new Date(year, monthNumber, 0).getDate();

  const payloads: { loanId: string; payload: Record<string, unknown> }[] = [];

  for (const loan of loans) {
    if (loan.status !== LoanStatus.ACTIVE && loan.status !== LoanStatus.OVERDUE) {
      continue;
    }

    /*
     * An EMI date is what opts a loan into automatic expense creation. Without one there is no
     * day to debit, so nothing is invented for the month.
     */
    if (loan.emiDay === null) {
      continue;
    }

    const calculationId = loan.loanCalculationId;

    if (typeof calculationId === "string" && calculationId.length > 0) {
      const calculation = calculations[calculationId];

      // A loan imported from a saved scenario exists only for the months its schedule covers.
      // A month outside it has no instalment, so nothing is invented for it.
      if (!calculation) {
        continue;
      }

      const projection = projectLoanCalculationMonth(calculation, monthStart);

      if (!projection || !projection.emi || projection.emi <= 0) {
        continue;
      }
    } else {
      if (!loan.emiAmount || loan.emiAmount <= 0) {
        continue;
      }

      if (monthStart.isBefore(dayjs(loan.startDate).startOf("month"))) {
        continue;
      }

      if (loan.endDate && monthStart.isAfter(dayjs(loan.endDate).startOf("month"))) {
        continue;
      }
    }

    const day = Math.min(loan.emiDay, lastDay);
    const date = `${month}-${String(day).padStart(2, "0")}`;

    payloads.push({
      loanId: loan.id,
      payload: {
        title: `${loan.title} EMI`,
        date,
        loanId: loan.id,
        // NACH is a bank debit, and the API requires a bank-funded expense to name its account.
        // Without one every auto-generated instalment was rejected (and the failure swallowed),
        // so fall back to "other" when the loan has no linked account.
        ...(loan.bankId
          ? { paymentMode: PaymentMode.NACH, bankId: loan.bankId }
          : { paymentMode: PaymentMode.OTHER }),
        destination: Destination.BANK_ACCOUNT,
        isEssential: true,
        isRecurring: true,
        recurrenceFrequency: RecurrenceFrequency.MONTHLY,
        notes: `Auto-generated loan instalment for ${month}.`,
      },
    });
  }

  return payloads;
};
