"use client";

import { useMemo } from "react";
import dayjs from "dayjs";
import { todayAsDateOnly } from "@/helpers/dates";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { listLoans } from "@/services/finance/records";
import type { AuthedRequest } from "@/services/finance/records";
import { getCalculationsByIds } from "@/services/loan/calculations";
import { buildSchedule } from "@/components/Loans/helpers/loanProjection";
import { toPaise } from "@/components/Common/LoanCalculator/helpers/calculationPayload";
import { Destination, InstallmentStatus, PaymentMode } from "@/types/FinanceTypes";
import type { Expense, Loan } from "@/types/FinanceTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type { SubtagId } from "@/types/contracts/tagCatalog.generated";

/** A prepayment of a loan's saved calculation, shaped as an expense. It is no stored record. */
export type PrepaymentExpense = Expense & { prepaymentOf: string };

export const isPrepaymentExpense = (expense: Expense): expense is PrepaymentExpense =>
  "prepaymentOf" in expense;

/** The prepayments of one loan in the months of `from` to `to`, none later than `today`. */
export const prepaymentsOfLoan = (
  loan: Loan,
  calculation: SavedLoanCalculation,
  today: string,
  from?: string,
  to?: string,
): PrepaymentExpense[] => {
  const built = buildSchedule(calculation);
  if (built === null) return [];

  const first = from?.slice(0, 7) ?? "";
  const upTo = to && to.slice(0, 7) < today.slice(0, 7) ? to.slice(0, 7) : today.slice(0, 7);

  return built.monthlyRows.flatMap((row, index) => {
    const start = dayjs(built.startMonth).startOf("month").add(index, "month");
    const month = start.format("YYYY-MM");
    const amount = toPaise(row.prepayments);
    if (amount <= 0 || month < first || month > upTo) return [];

    // A prepayment names its month only, so it is shown on the instalment day.
    const day = Math.min(loan.emiDay ?? 1, start.daysInMonth());

    return [
      {
        id: `prepayment:${loan.id}:${month}`,
        prepaymentOf: loan.id,
        createdAt: "",
        updatedAt: "",
        deletedAt: null,
        title: `${loan.title} prepayment`,
        amount,
        date: `${month}-${String(day).padStart(2, "0")}`,
        tagId: "emi",
        subtagId: (loan.loanType === "home" ? "house" : loan.loanType) as SubtagId,
        loanId: loan.id,
        installmentStatus: InstallmentStatus.COMPLETED,
        paymentMode: PaymentMode.OTHER,
        bankId: null,
        cardId: null,
        destination: Destination.BANK_ACCOUNT,
        merchant: null,
        reason: null,
        reference: null,
        isEssential: true,
        notes: null,
      } as PrepaymentExpense,
    ];
  });
};

const load = async (request: AuthedRequest) => {
  const { items: loans } = await listLoans(request, { limit: 100 });
  const ids = loans.flatMap((loan) => (loan.loanCalculationId ? [loan.loanCalculationId] : []));

  return { loans, calculations: ids.length > 0 ? await getCalculationsByIds(request, ids) : {} };
};

/** The prepayments made on the user's loans, as rows for the expenses screens and totals. */
export const usePrepaymentExpenses = (from?: string, to?: string, reloadToken = 0) => {
  const today = todayAsDateOnly();
  const { data, isLoading } = useCachedRequest("loans.prepayments", load, reloadToken);

  const rows = useMemo(
    () =>
      (data?.loans ?? [])
        .flatMap((loan) => {
          const calculation = loan.loanCalculationId
            ? data?.calculations[loan.loanCalculationId]
            : undefined;

          return calculation ? prepaymentsOfLoan(loan, calculation, today, from, to) : [];
        })
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data, from, to, today],
  );

  return { rows, isLoading };
};
