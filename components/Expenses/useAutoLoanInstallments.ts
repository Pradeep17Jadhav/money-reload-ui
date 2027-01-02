"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import {
  createExpense,
  listExpenses,
  listLoans,
  updateExpense,
} from "@/services/finance/records";
import { getCalculationsByIds } from "@/services/loan/calculations";
import { installmentPayloadsForMonth } from "@/components/Expenses/installmentPayloads";
import { LoanStatus } from "@/types/FinanceTypes";
import type { Expense, Loan } from "@/types/FinanceTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

type Options = {
  /** The selected month as `YYYY-MM`. */
  month: string;
  /** True while that month's expense list is still being read. */
  isListLoading: boolean;
  /** A failed list read must never trigger writes. */
  listError: string | null;
  /** Called once anything has been written, to re-read the list and its totals. */
  onSeeded: () => void;
};

const monthBounds = (month: string): { from: string; to: string } => {
  const [year, number] = month.split("-");
  const lastDay = new Date(Number(year), Number(number), 0).getDate();

  return {
    from: `${month}-01`,
    to: `${month}-${String(lastDay).padStart(2, "0")}`,
  };
};

const pad = (value: number): string => String(value).padStart(2, "0");

/**
 * Keeps the month's loan-installment expenses in step with their loans.
 *
 * Two jobs, both driven by reading the month's stored rows first:
 *
 * - create an installment for any active loan with an EMI date that has none yet (a user can set
 *   an EMI date on a second loan after the first has already been seeded);
 * - move an existing installment's date when the loan's EMI date changed since the installment
 *   was last saved (a date the user set on the installment afterwards is left alone).
 *
 * A linked expense deliberately stores no amount: its figure is resolved from the loan on every
 * read, so a changed EMI is already reflected without a write. Only the date, which the expense
 * does own, needs to be brought up to date here.
 *
 * Guards are refs rather than state — setting state from this effect would re-run it mid-batch
 * and start the writes twice. The server's unique index is the final backstop.
 */
export const useAutoLoanInstallments = ({
  month,
  isListLoading,
  listError,
  onSeeded,
}: Options): { isSeeding: boolean; loansWithoutEmiDate: number } => {
  const { authorisedRequest } = useAuth();
  const attempted = useRef<Set<string>>(new Set());
  const inFlight = useRef(false);

  const [loans, setLoans] = useState<Loan[]>([]);
  const [calculations, setCalculations] = useState<Record<string, SavedLoanCalculation>>({});
  const [isLoadingLoans, setIsLoadingLoans] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setIsLoadingLoans(true);

      try {
        const { items } = await listLoans(authorisedRequest, { limit: MAX_PAGE_LIMIT });
        const calculationIds = [
          ...new Set(
            items
              .filter(
                (loan) =>
                  typeof loan.loanCalculationId === "string" &&
                  loan.loanCalculationId.length > 0
              )
              .map((loan) => loan.loanCalculationId as string)
          ),
        ];
        const found =
          calculationIds.length > 0
            ? await getCalculationsByIds(authorisedRequest, calculationIds)
            : {};

        if (!cancelled) {
          setLoans(items);
          setCalculations(found);
        }
      } catch {
        // With no loans readable there is nothing to reconcile, and the expense list keeps its
        // own error copy. A failed secondary read must not turn into a failed screen.
        if (!cancelled) {
          setLoans([]);
          setCalculations({});
        }
      } finally {
        if (!cancelled) {
          setIsLoadingLoans(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [authorisedRequest]);

  useEffect(() => {
    if (isListLoading || isLoadingLoans || inFlight.current || listError !== null) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      try {
        const { from, to } = monthBounds(month);
        const { items: existing } = await listExpenses(authorisedRequest, {
          from,
          to,
          limit: MAX_PAGE_LIMIT,
        });

        if (cancelled) {
          return;
        }

        const loansById = new Map(loans.map((loan) => [loan.id, loan]));
        const recorded = new Map<string, Expense>();

        for (const expense of existing) {
          if (typeof expense.loanId === "string" && expense.loanId.length > 0) {
            recorded.set(expense.loanId, expense);
          }
        }

        const missing = installmentPayloadsForMonth(loans, calculations, month).filter(
          ({ loanId }) => !recorded.has(loanId)
        );

        /*
         * An expense's own date is the only thing here that can go stale: its amount and category
         * are read from the loan at display time. Moving the date within the same month leaves the
         * internal `installmentMonth` alone, so the unique index still holds.
         */
        const moved: { id: string; date: string }[] = [];

        for (const [loanId, expense] of recorded) {
          const loan = loansById.get(loanId);

          if (!loan || loan.emiDay === null || !/^\d{4}-\d{2}-\d{2}$/.test(expense.date)) {
            continue;
          }

          // Clamp to the month's length: an EMI on the 31st falls on 28/29 Feb, 30 Apr, ...
          // Unclamped, "2027-02-31" was sent and rejected, so the instalment never moved.
          const [year, monthNumber] = month.split("-").map(Number);
          const lastDay = new Date(year, monthNumber, 0).getDate();
          const date = `${month}-${pad(Math.min(loan.emiDay, lastDay))}`;

          /*
           * Only a loan changed after the instalment was last saved can have a newer EMI date
           * to follow. An instalment edited after its loan was a date the user picked by hand
           * (paid early, paid late), and moving it back would undo their edit on every visit.
           */
          const loanIsNewer = Date.parse(loan.updatedAt) > Date.parse(expense.updatedAt);

          if (expense.date !== date && loanIsNewer) {
            moved.push({ id: expense.id, date });
          }
        }

        /*
         * Keyed by what is actually outstanding, so adding an EMI date to another loan later —
         * or changing one — produces a new key and a new batch, while a re-render over the same
         * set does nothing.
         */
        const key = `${month}|create:${missing
          .map(({ loanId }) => loanId)
          .sort()
          .join(",")}|move:${moved
          .map(({ id, date }) => `${id}@${date}`)
          .sort()
          .join(",")}`;

        if (
          (missing.length === 0 && moved.length === 0) ||
          attempted.current.has(key)
        ) {
          return;
        }

        attempted.current.add(key);
        inFlight.current = true;
        setIsSeeding(true);

        try {
          await Promise.all([
            ...missing.map(({ payload }) => createExpense(authorisedRequest, payload)),
            ...moved.map(({ id, date }) =>
              updateExpense(authorisedRequest, id, { date })
            ),
          ]);
          onSeeded();
        } finally {
          inFlight.current = false;
          if (!cancelled) {
            setIsSeeding(false);
          }
        }
      } catch {
        // A failed read or a partial write must not be retried on the next render: the server's
        // unique index would reject the duplicates, and the user can edit the rows by hand.
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [
    authorisedRequest,
    calculations,
    isListLoading,
    isLoadingLoans,
    listError,
    loans,
    month,
    onSeeded,
  ]);

  const loansWithoutEmiDate = useMemo(
    () =>
      loans.filter(
        (loan) =>
          loan.emiDay === null &&
          !loan.isFlexible &&
          (loan.status === LoanStatus.ACTIVE || loan.status === LoanStatus.OVERDUE)
      ).length,
    [loans]
  );

  return { isSeeding, loansWithoutEmiDate };
};
