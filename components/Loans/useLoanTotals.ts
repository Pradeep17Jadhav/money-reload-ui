"use client";

import { useMemo } from "react";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { listLoans } from "@/services/finance/records";
import type { AuthedRequest } from "@/services/finance/records";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import { useImportedLoanFigures } from "@/components/Loans/useImportedLoanFigures";
import { isImportedLoan } from "@/components/Loans/useImportedLoanFigures";
import { balanceOwed } from "@/components/Loans/helpers/loanProjection";
import { scenarioFromLoan } from "@/components/Loans/helpers/loanScenario";
import type { Loan } from "@/types/FinanceTypes";
import { LoanStatus } from "@/types/FinanceTypes";

export type LoanTotals = {
  totalLoans: number;
  activeLoans: number;
  closedLoans: number;
  /** Integer paise, including the amounts advanced on imported loans. */
  totalPrincipal: number;
  /** Integer paise, read at the current month. */
  totalEmi: number;
  /**
   * Integer paise still owed on the loans being repaid, after this month's instalment. A loan
   * without terms to work a balance out from counts at what was borrowed.
   */
  totalOwed: number;
  importedLoans: number;
  /** Loans whose calculation could not be read, and which therefore contribute nothing. */
  unresolved: number;
  /** True while the list, or any imported loan's calculation, is still being read. */
  isLoading: boolean;
  error: string | null;
};

const EMPTY: LoanTotals = {
  totalLoans: 0,
  activeLoans: 0,
  closedLoans: 0,
  totalPrincipal: 0,
  totalEmi: 0,
  totalOwed: 0,
  importedLoans: 0,
  unresolved: 0,
  isLoading: true,
  error: null,
};

const NO_LOANS: Loan[] = [];

const loadLoans = async (request: AuthedRequest) =>
  (await listLoans(request, { limit: MAX_PAGE_LIMIT })).items;

/**
 * Totals computed in the browser, across every loan the user holds.
 *
 * The API's own summary aggregates *stored* values, and an imported loan stores none — its
 * principal and EMI live on the calculation. A total taken from the server would quietly
 * omit every imported loan, so these are summed from the loans themselves with each import
 * resolved first.
 *
 * Capped at {@link MAX_PAGE_LIMIT} loans, the same ceiling the API enforces. A user with more
 * loans than that gets a total over the first hundred; the count beside it says how many
 * loans there are, so a shortfall is visible rather than inferred.
 */
export const useLoanTotals = (reloadToken = 0): LoanTotals => {
    const { data, isLoading: isLoadingList, error } = useCachedRequest(
        "loans.all",
        loadLoans,
        reloadToken
    );
    const loans = data ?? NO_LOANS;

    const { figuresFor, calculationFor, isResolving, unresolved } = useImportedLoanFigures(
        loans,
        reloadToken
    );

    const totals = useMemo<LoanTotals>(() => {
        if (isLoadingList) {
            return EMPTY;
        }

        let totalPrincipal = 0;
        let totalEmi = 0;
        let totalOwed = 0;
        let activeLoans = 0;
        let closedLoans = 0;
        let importedLoans = 0;

        for (const loan of loans) {
            if (loan.status === LoanStatus.ACTIVE) {
                activeLoans += 1;
            }
            if (loan.status === LoanStatus.CLOSED) {
                closedLoans += 1;
            }
            if (isImportedLoan(loan)) {
                importedLoans += 1;
            }

            const figures = figuresFor(loan);
            totalPrincipal += figures.principal ?? 0;
            // Only a loan still being repaid has an EMI going out each month.
            if (loan.status === LoanStatus.ACTIVE) {
                totalEmi += figures.emiAmount ?? 0;
            }
            if (loan.status === LoanStatus.ACTIVE || loan.status === LoanStatus.OVERDUE) {
                const terms = isImportedLoan(loan) ? calculationFor(loan) : scenarioFromLoan(loan);
                totalOwed += loan.isFlexible
                    ? (loan.outstandingPrincipal ?? figures.principal ?? 0)
                    : ((terms && balanceOwed(terms)) ?? figures.principal ?? 0);
            }
        }

        return {
            totalLoans: loans.length,
            activeLoans,
            closedLoans,
            totalPrincipal,
            totalEmi,
            totalOwed,
            importedLoans,
            unresolved,
            isLoading: isResolving,
            error,
        };
    }, [calculationFor, error, figuresFor, isLoadingList, isResolving, loans, unresolved]);

    return totals;
};
