"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Workbench from "@/components/Calculator/Workbench/Workbench";
import Section from "@/components/Section/Section";
import LoanBalanceChart from "@/components/Calculator/Growth/LoanBalanceChart";
import { useLoanCalculator } from "@/hooks/Loan/useLoanCalculator";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import { LoanCalculatorProps } from "@/components/Loan/LoanCalculatorSummary";
import { useLoanAmortisation } from "@/hooks/Loan/useLoanAmortisation";
import LoanAmortisation from "../LoanAmortisation/LoanAmortisation";
import CommonLoanCalculatorInput from "../CommonLoanCalculatorInput/CommonLoanCalculatorInput";
import { usePrepayment } from "@/hooks/Loan/usePrepayments";
import {
  expandPrepayments,
  getLoanSignature,
} from "@/hooks/Loan/usePrepayments";
import { usePrepaymentsProvider } from "@/contexts/loan/prepaymentsContext";
import { PrepaymentsActionType } from "@/contexts/loan/prepaymentsContext";
import {
  MAX_ROI,
  MIN_LOAN_AMOUNT,
  MIN_ROI,
  ROI_STEP,
} from "@/constants/calculator";
import {
  getLoanAmountInverseScaleByCurrency,
  getLoanAmountScaleByCurrency,
  getLoanMaxByCurrency,
} from "./constants";
import SaveCalculationDialog from "@/components/Loan/SaveCalculationDialog/SaveCalculationDialog";
import type { SaveCalculationValues } from "@/components/Loan/SaveCalculationDialog/SaveCalculationDialog";
import {
  buildCalculationPayload,
  toCalculationDraft,
} from "../helpers/calculationPayload";
import { dropRedundantChanges } from "../helpers/redundantChanges";
import {
  createCalculation,
  updateCalculation,
} from "@/services/loan/calculations";
import { useSavedCalculationsProvider } from "@/contexts/loan/savedCalculationsContext";
import { useAuth } from "@/contexts/authContext";
import { useCurrency } from "@/contexts/currency";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";
import type {
  AmortisationOverrides,
  MonthOverride,
} from "@/types/Loan/LoanTypes";

import { buildAmortisation } from "@/sdk/finance/amortisation";
import { calculateEmi, joinMonths } from "@/sdk/finance/loan";
import { describeLoanChanges } from "@/sdk/finance/loanChanges";
import type { Tenure } from "@/types/ConfigTypes";

import styles from "./CommonLoanCalculator.module.css";

/**
 * A loan whose tenure was solved from an EMI runs on that EMI, not on the one its whole-month
 * tenure implies. A saved scenario stores only terms, so the chosen EMI is written as a change
 * from the first month — which restores the same schedule — unless the user already set one.
 */
export const withSolvedEmi = (
  overrides: AmortisationOverrides,
  {
    fixedEmi,
    loanAmount,
    roi,
    tenure,
  }: { fixedEmi?: number; loanAmount: number; roi: string; tenure: Tenure },
): AmortisationOverrides => {
  if (fixedEmi === undefined || overrides[0]?.emi !== undefined) {
    return overrides;
  }
  const impliedEmi = calculateEmi(
    loanAmount,
    parseFloat(roi) || 0,
    joinMonths(tenure),
  );
  if (Math.abs(impliedEmi - fixedEmi) < 0.5) {
    return overrides;
  }
  return { ...overrides, 0: { ...overrides[0], emi: fixedEmi } };
};

type Props = {
  loanCalculatorType: LoanCalculatorType;
  Summary: React.ComponentType<LoanCalculatorProps>;
};

const CommonLoanCalculator = ({ loanCalculatorType, Summary }: Props) => {
  const { currency } = useCurrency();
  const { authorisedRequest } = useAuth();
  const {
    refetch: refetchCalculations,
    pendingCalculation,
    clearPendingCalculation,
  } = useSavedCalculationsProvider();
  const resultRef = useRef<HTMLDivElement>(null);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [saveFieldErrors, setSaveFieldErrors] = useState<
    Record<string, string>
  >({});
  const [activeCalculation, setActiveCalculation] =
    useState<SavedLoanCalculation | null>(null);
  const [amortisationError, setAmortisationError] = useState<string | null>(
    null,
  );
  const {
    resultsReady,
    isValidForm,
    loanAmount,
    totalPaid,
    roi,
    tenure,
    startMonth,
    handleStartMonthChange,
    interestPaid,
    timesPaid,
    emi,
    calculate,
    handleLoanAmountChange,
    handleROIChange,
    handleTenureYearsChange,
    handleTenureMonthsChange,
    applyScenario,
    solveFor,
    setSolveFor,
    emiInput,
    handleEmiInputChange,
    effectiveRoi,
    effectiveTenure,
    fixedEmi,
    solveError,
    minimumEmi,
  } = useLoanCalculator({ loanCalculatorType });

  const { prepayments, dispatch } = usePrepaymentsProvider();
  /*
   * Everything downstream — prepayments, the schedule, the summary and the saved
   * scenario — runs on the *resolved* loan: the inputs, plus whichever figure was solved.
   */
  const { prepaymentsByMonth, hasPrepayments } = usePrepayment({
    prepayments,
    tenure: effectiveTenure,
    startMonth,
  });

  const {
    schedule,
    yearlyRowData: yearlyAmortisationData,
    monthlyRowData: monthlyAmortisationData,
    downloadAmortisation,
    interestPaidActual,
    principalPaidActual,
    totalPrepayments,
    totalPaidActual,
    timesPaidActual,
    hasManualChanges,
    overrides,
    applyMonthChanges,
  } = useLoanAmortisation(
    loanAmount,
    effectiveRoi,
    effectiveTenure,
    prepaymentsByMonth,
    hasPrepayments,
    startMonth,
    fixedEmi,
  );

  /** The same loan left alone: no prepayments and no edited months. */
  const untouchedSchedule = useMemo(
    () =>
      buildAmortisation({
        loanAmount,
        rateOfInterest: parseFloat(effectiveRoi) || 0,
        tenureMonths: joinMonths(effectiveTenure),
        baseDate: startMonth,
        prepaymentsByMonth: {},
        overrides: {},
        emi: fixedEmi,
      }),
    [effectiveRoi, effectiveTenure, fixedEmi, loanAmount, startMonth],
  );
  const changes = useMemo(
    () => describeLoanChanges(schedule, untouchedSchedule),
    [schedule, untouchedSchedule],
  );

  /**
   * What the loan costs with no prepayments, for the savings line. The closed form is
   * exact when the tenure is an input; a solved tenure ends on a smaller final EMI, so
   * its baseline is read off the plain schedule instead.
   */
  const baselineTotalPaid =
    fixedEmi === undefined ? totalPaid : untouchedSchedule.totals.totalPayment;

  /**
   * Loads a saved scenario over the current one, replacing every input it covers.
   *
   * One pass, not three: the loan terms, the prepayments and the month changes all
   * come from the same scenario, and applying them in separate renders would put the
   * schedule through intermediate loans that the user never saved and never saw.
   *
   * The month changes are installed *after* the terms and prepayments, and tagged
   * with the fingerprint of the loan they describe — `useLoanAmortisation` clears
   * month changes whenever the loan changes, and without the tag the restore's own
   * changes would be discarded on the render that installs them.
   */
  const handleApplyCalculation = useCallback(
    (calculation: SavedLoanCalculation) => {
      const draft = toCalculationDraft(calculation);

      /*
       * The fingerprint is computed from the scenario itself rather than from the loan
       * currently on screen, because the loan about to be installed *is* the one these
       * month changes describe. `useLoanAmortisation` keeps the changes while the loan
       * still matches this and drops them the moment it stops doing so.
       */
      const signature = getLoanSignature({
        loanAmount: draft.loanAmount,
        roi: draft.roi,
        tenure: draft.tenure,
        prepaymentsByMonth: expandPrepayments({
          prepayments: draft.prepayments,
          tenure: draft.tenure,
          startMonth: draft.startMonth,
        }),
      });

      dispatch({
        type: PrepaymentsActionType.REPLACE_PREPAYMENTS,
        prepayments: draft.prepayments,
      });
      applyScenario({
        currency: draft.currency,
        terms: {
          loanAmount: draft.loanAmount,
          roi: draft.roi,
          tenure: draft.tenure,
          startMonth: draft.startMonth,
        },
      });
      applyMonthChanges(draft.overrides, signature);
    },
    [applyMonthChanges, applyScenario, dispatch],
  );

  /*
   * Applied from an effect rather than from the dropdown's own handler: the dropdown and
   * the calculator are siblings, so the scenario travels through the provider and this is
   * the only place that can put it into calculator state.
   */
  useEffect(() => {
    if (!pendingCalculation) {
      return;
    }

    handleApplyCalculation(pendingCalculation);
    setActiveCalculation(pendingCalculation);
    clearPendingCalculation();
  }, [clearPendingCalculation, handleApplyCalculation, pendingCalculation]);

  /**
   * A month edit made while a saved scenario is loaded is written back to that scenario.
   *
   * The payload is rebuilt from the *saved* scenario, not from whatever terms happen to be on
   * screen: changing one month is not an invitation to silently rewrite the loan amount or rate
   * the user stored. Only the overrides change.
   */
  const persistMonthChanges = useCallback(
    async (nextOverrides: AmortisationOverrides) => {
      // A scenario with no id was not saved: a loan recorded by hand opens this way. Its edits
      // stay on screen, and nothing is written back to a calculation that does not exist.
      if (!activeCalculation || activeCalculation.id === "") {
        return;
      }

      const draft = toCalculationDraft(activeCalculation);
      const payload = buildCalculationPayload(
        {
          loanCalculatorType: draft.loanCalculatorType,
          currency: draft.currency,
          loanAmount: draft.loanAmount,
          roi: draft.roi,
          tenure: draft.tenure,
          startMonth: draft.startMonth,
          prepayments: draft.prepayments,
          overrides: nextOverrides,
        },
        {
          name: activeCalculation.name,
          description: activeCalculation.description ?? "",
        },
      );

      if (!payload) {
        return;
      }

      try {
        await updateCalculation(
          authorisedRequest,
          activeCalculation.id,
          payload,
        );
        setAmortisationError(null);
        refetchCalculations();
      } catch (thrown) {
        setAmortisationError(getAuthErrorCopy(thrown).banner);
      }
    },
    [activeCalculation, authorisedRequest, refetchCalculations],
  );

  /*
   * The loan the month changes belong to, fingerprinted the way the hook fingerprints it, so
   * a cleaned set of changes can be installed without the hook dropping it as stale.
   */
  const monthChangesSignature = useMemo(
    () =>
      getLoanSignature({
        loanAmount,
        roi: effectiveRoi,
        tenure: effectiveTenure,
        prepaymentsByMonth,
      }),
    [effectiveRoi, effectiveTenure, loanAmount, prepaymentsByMonth],
  );

  /**
   * Installs a new set of month changes, on screen and in the saved scenario.
   *
   * An EMI or rate change that repeats the value already in force is dropped first, so the saved
   * loan never keeps an edit that changes nothing. The EMI is compared with the one the saved terms
   * produce, not the one on screen: a reload starts from those terms, so a solved loan's pinned
   * first-month EMI is kept. Prepayments and disbursements are one-off and always kept.
   */
  const commitMonthChanges = useCallback(
    (next: AmortisationOverrides) => {
      const cleaned = dropRedundantChanges(next, {
        baseRate: parseFloat(effectiveRoi) || 0,
        baseEmi: calculateEmi(
          loanAmount,
          parseFloat(effectiveRoi) || 0,
          joinMonths(effectiveTenure),
        ),
      });

      applyMonthChanges(cleaned, monthChangesSignature);

      if (activeCalculation) {
        void persistMonthChanges(cleaned);
      }
    },
    [
      activeCalculation,
      applyMonthChanges,
      effectiveRoi,
      effectiveTenure,
      loanAmount,
      monthChangesSignature,
      persistMonthChanges,
    ],
  );

  const handleApplyMonthChange = useCallback(
    (monthIndex: number, change: MonthOverride) => {
      // Merged, as on screen: a change to one field keeps the others of that month.
      const merged: MonthOverride = { ...overrides[monthIndex], ...change };
      commitMonthChanges({ ...overrides, [monthIndex]: merged });
    },
    [commitMonthChanges, overrides],
  );

  const handleResetMonthChange = useCallback(
    (monthIndex: number) => {
      const next = { ...overrides };
      delete next[monthIndex];
      commitMonthChanges(next);
    },
    [commitMonthChanges, overrides],
  );

  const handleCalculateBtnClick = useCallback(
    (valid?: boolean) => {
      calculate(valid);
      resultRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    },
    [calculate],
  );

  const handleOpenSaveDialog = useCallback(() => {
    setSaveBanner(null);
    setSaveFieldErrors({});
    setIsSaveDialogOpen(true);
  }, []);

  const handleCloseSaveDialog = useCallback(() => {
    setIsSaveDialogOpen(false);
  }, []);

  const handleSaveCalculation = useCallback(
    async ({ name, description }: SaveCalculationValues) => {
      const payload = buildCalculationPayload(
        {
          loanCalculatorType,
          currency,
          loanAmount,
          roi: effectiveRoi,
          tenure: effectiveTenure,
          startMonth,
          prepayments,
          overrides: withSolvedEmi(overrides, {
            fixedEmi,
            loanAmount,
            roi: effectiveRoi,
            tenure: effectiveTenure,
          }),
        },
        { name, description },
      );

      if (!payload) {
        return;
      }

      setIsSaving(true);
      setSaveBanner(null);
      setSaveFieldErrors({});

      try {
        await createCalculation(authorisedRequest, payload);
        /*
         * Closed on success only. A rejection leaves the dialog open with the
         * typed name intact, so one rejected field costs a correction rather
         * than the whole form.
         */
        setIsSaveDialogOpen(false);
        refetchCalculations();
      } catch (thrown) {
        const copy = getAuthErrorCopy(thrown);
        setSaveBanner(copy.banner);
        setSaveFieldErrors(copy.fields);
      } finally {
        setIsSaving(false);
      }
    },
    [
      authorisedRequest,
      currency,
      effectiveRoi,
      effectiveTenure,
      fixedEmi,
      loanAmount,
      loanCalculatorType,
      overrides,
      prepayments,
      refetchCalculations,
      startMonth,
    ],
  );

  const input = useMemo(
    () => (
      <CommonLoanCalculatorInput
        loanCalculatorType={loanCalculatorType}
        loanAmount={loanAmount}
        roi={roi}
        tenure={tenure}
        startMonth={startMonth}
        isValidForm={isValidForm}
        minAmount={MIN_LOAN_AMOUNT}
        maxAmount={getLoanMaxByCurrency(currency)}
        minRoi={MIN_ROI}
        maxRoi={MAX_ROI}
        stepAmount={1}
        stepRoi={ROI_STEP}
        calculate={handleCalculateBtnClick}
        handleLoanAmountChange={handleLoanAmountChange}
        handleROIChange={handleROIChange}
        handleTenureYearsChange={handleTenureYearsChange}
        handleTenureMonthsChange={handleTenureMonthsChange}
        handleStartMonthChange={handleStartMonthChange}
        getLoanAmountScale={getLoanAmountScaleByCurrency(currency)}
        getLoanAmountInverseScale={getLoanAmountInverseScaleByCurrency(
          currency,
        )}
        onSaveCalculations={handleOpenSaveDialog}
        solveFor={solveFor}
        onSolveForChange={setSolveFor}
        emiInput={emiInput}
        handleEmiInputChange={handleEmiInputChange}
        solvedRoi={effectiveRoi}
        solvedTenure={effectiveTenure}
        solveError={solveError}
        minimumEmi={minimumEmi}
      />
    ),
    [
      loanCalculatorType,
      loanAmount,
      roi,
      tenure,
      startMonth,
      isValidForm,
      handleCalculateBtnClick,
      handleLoanAmountChange,
      handleROIChange,
      handleTenureYearsChange,
      handleTenureMonthsChange,
      handleStartMonthChange,
      handleOpenSaveDialog,
      currency,
      solveFor,
      setSolveFor,
      emiInput,
      handleEmiInputChange,
      effectiveRoi,
      effectiveTenure,
      solveError,
      minimumEmi,
    ],
  );

  /**
   * The closed-form totals only describe the loan as originally set up. As soon
   * as a prepayment or a manual change alters the schedule, the summary has to be
   * read back off the schedule instead, or it would contradict the table.
   */
  const useScheduleTotals =
    hasPrepayments || hasManualChanges || fixedEmi !== undefined;

  /*
   * A tenure of nothing has no schedule, and the form that says so is one render behind the
   * schedule. Results are shown only when there is a schedule to show, so the summary never
   * reads a month that is not there.
   */
  const hasSchedule =
    joinMonths(effectiveTenure) > 0 && monthlyAmortisationData.length > 0;

  const summaryLoanProps = {
    hasPrepayments,
    hasManualChanges,
    editedMonths: Object.keys(overrides).length,
    changes,
    principalPaid: useScheduleTotals ? principalPaidActual : loanAmount,
    timesMultiplied: useScheduleTotals ? timesPaidActual : timesPaid,
    totalPaid: useScheduleTotals ? totalPaidActual : totalPaid,
    interestPaid: useScheduleTotals ? interestPaidActual : interestPaid,
    prepayments: useScheduleTotals ? totalPrepayments : 0,
    starts: monthlyAmortisationData[0]?.year,
    ends: monthlyAmortisationData[monthlyAmortisationData.length - 1]?.year,
    prepaymentSavings: baselineTotalPaid - totalPaidActual,
  };

  return (
    <div className={styles.container}>
      <Workbench
        inputs={input}
        results={
          <Summary
            ref={resultRef}
            resultsReady={resultsReady}
            isValidForm={isValidForm && hasSchedule}
            loanAmount={loanAmount}
            roi={effectiveRoi}
            emi={emi}
            solveFor={solveFor}
            tenureMonths={monthlyAmortisationData.length}
            {...summaryLoanProps}
          />
        }
      />

      {amortisationError && (
        <p
          className={styles.saveBanner}
          role="alert"
          data-testid="amortisation-save-error"
        >
          {amortisationError}
        </p>
      )}

      {isValidForm && hasSchedule && resultsReady && (
        <div className={styles.schedule}>
          {yearlyAmortisationData.length > 1 && (
            <div className={styles.overTime}>
              <Section
                title="Loan over time"
                subtitle="Principal and interest paid each year, and the balance left"
                autoHeight
              >
                <LoanBalanceChart rows={yearlyAmortisationData} />
              </Section>
            </div>
          )}
          <LoanAmortisation
            hasPrepayments={hasPrepayments}
            hasManualChanges={hasManualChanges}
            amortisationDataYearly={yearlyAmortisationData}
            amortisationDataMonthly={monthlyAmortisationData}
            downloadAmortisation={downloadAmortisation}
            overrides={overrides}
            onApplyMonthChange={handleApplyMonthChange}
            onResetMonthChange={handleResetMonthChange}
          />
        </div>
      )}

      <SaveCalculationDialog
        open={isSaveDialogOpen}
        isSaving={isSaving}
        banner={saveBanner}
        errors={saveFieldErrors}
        onClose={handleCloseSaveDialog}
        onSubmit={(values) => {
          void handleSaveCalculation(values);
        }}
      />
    </div>
  );
};

export default CommonLoanCalculator;
