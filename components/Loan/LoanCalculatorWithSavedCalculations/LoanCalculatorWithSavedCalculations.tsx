"use client";

import { useEffect, useState } from "react";
import CommonLoanCalculator from "@/components/Common/LoanCalculator/CommonLoanCalculator/CommonLoanCalculator";
import LoanCalculatorSummary from "@/components/Loan/LoanCalculatorSummary";
import SavedCalculationsSelect from "@/components/Loan/SavedCalculationsSelect/SavedCalculationsSelect";
import { PrepaymentsProvider } from "@/contexts/loan/prepaymentsContext";
import { useSavedCalculationsProvider } from "@/contexts/loan/savedCalculationsContext";
import { useAuth } from "@/contexts/authContext";
import { replaceAddress } from "@/hooks/Common/useBackToClose";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { scenarioForLoan } from "@/components/Loans/helpers/loanScenario";
import { ApiError } from "@/services/apiClient";
import type { Loan } from "@/types/FinanceTypes";
import { LoanCalculatorType } from "@/types/ConfigTypes";

import styles from "./LoanCalculatorWithSavedCalculations.module.css";

/** The query parameter that names a loan to open. Only its id: never the amounts. */
const LOAN_PARAM = "loan";
const CALCULATOR_PATH = "/loan-emi-calculator";

/**
 * The dropdown and the calculator it drives, on one client boundary.
 *
 * They have to be in the same React tree to share a context, but only the calculator
 * is interactive, so this wrapper is what the page renders — the dropdown above, the
 * calculator below, and the provider around both. A server component cannot hold the
 * selection, which is why the page does not compose these two directly.
 *
 * The subtitle and the dropdown share one row above the calculator, so the saved
 * scenarios read as part of the page heading rather than as a control inside the form.
 *
 * A loan opened from the Loans tab arrives as `?loan=<id>`. Its scenario is read and applied
 * through the same path as a saved calculation picked from the dropdown, and the id is then
 * taken out of the address, so a reload does not quietly put back the loan over edits made since.
 * Reading a loan writes nothing: it is only ever a GET.
 */
const LoanCalculatorWithSavedCalculations = ({
  subtitle,
}: {
  subtitle: string;
}) => {
  const { isSignedIn, authorisedRequest } = useAuth();
  // Read here so the provider above is definitely mounted for this subtree; the value
  // itself belongs to the dropdown and the calculator, not to this shell.
  const { applyCalculation } = useSavedCalculationsProvider();
  /*
   * The loan named in the address, read once after the first render. Not while rendering: on a
   * move from the Loans page the address still says `/loans` at that point.
   */
  const [requestedLoanId, setRequestedLoanId] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get(LOAN_PARAM);
    if (id) setRequestedLoanId(id);
  }, []);
  /** The saved calculation behind the opened loan, shown as chosen in the dropdown. */
  const [openedCalculationId, setOpenedCalculationId] = useState("");
  const [openedTitle, setOpenedTitle] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  // A loan can only be read by a signed-in visitor. Said as a message, not stored as state.
  const awaitingSignIn = requestedLoanId !== null && !isSignedIn;

  useEffect(() => {
    if (requestedLoanId === null || !isSignedIn) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      try {
        // The single-loan read answers `{ loan }`, not the bare record; reading it as a bare record
        // leaves every opened loan without its figures.
        const { loan } = await authorisedRequest<{ loan: Loan }>(
          `/loans/${encodeURIComponent(requestedLoanId)}`,
        );
        const scenario = await scenarioForLoan(authorisedRequest, loan);

        if (cancelled) {
          return;
        }

        if (scenario === null) {
          setOpenError(
            "The figures for this loan could not be read, so the calculator was left as it was.",
          );
          setRequestedLoanId(null);
          return;
        }

        setOpenError(null);
        setOpenedTitle(loan.title);
        applyCalculation(scenario);
        setOpenedCalculationId(scenario.id);
        replaceAddress(CALCULATOR_PATH);
        setRequestedLoanId(null);
      } catch (thrown) {
        if (cancelled) {
          return;
        }

        setOpenedTitle(null);
        setOpenError(
          thrown instanceof ApiError && thrown.status === 404
            ? "That loan could not be found. It may have been deleted."
            : getAuthErrorCopy(thrown).banner,
        );
        setRequestedLoanId(null);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [applyCalculation, authorisedRequest, isSignedIn, requestedLoanId]);

  return (
    <>
      <div className={styles.toolbar}>
        <h2 className={styles.subtitle}>{subtitle}</h2>
        <div className={styles.savedCalculations}>
          <SavedCalculationsSelect presetId={openedCalculationId} />
        </div>
      </div>

      {(awaitingSignIn || openError) && (
        <p className={styles.openError} role="alert" data-testid="loan-open-error">
          {awaitingSignIn ? "Sign in to open a saved loan in the calculator." : openError}
        </p>
      )}

      {openedTitle && !openError && !awaitingSignIn && (
        <p className={styles.openNotice} role="status" data-testid="loan-opened">
          Filled in from your loan “{openedTitle}”.
        </p>
      )}

      <PrepaymentsProvider>
        <CommonLoanCalculator
          loanCalculatorType={LoanCalculatorType.HOME}
          Summary={LoanCalculatorSummary}
        />
      </PrepaymentsProvider>
    </>
  );
};

export default LoanCalculatorWithSavedCalculations;
