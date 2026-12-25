"use client";

import { ChangeEvent } from "react";
import { Alert, Label } from "uireload";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import BookmarkAddOutlinedIcon from "uireload/icons/BookmarkAddOutlined";
import { ActionButton, MonthField } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import Section from "@/components/Section/Section";
import { useAmountSelection } from "@/hooks/Loan/useLoanSelection";
import { LoanCalculatorType, Tenure } from "@/types/ConfigTypes";
import {
  defaultLoanTenureYears,
  labels,
  defaultLoanInterestRates,
  defaultLoanTenureMonths,
  defaultLoanAmount,
} from "./constants";
import InputElement from "../../InputElement/InputElement";
import TenureInputElement from "../../TenureInputElement/TenureInputElement";
import ViewResultsButton from "@/components/Calculator/ViewResultsButton/ViewResultsButton";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import { useCurrency } from "@/contexts/currency";
import { formatTenure, joinMonths } from "@/sdk/finance/loan";
import type { LoanSolveFor } from "@/sdk/finance/loan";
import type { LoanSolveError } from "@/hooks/Loan/useLoanCalculator";
import PrepaymentInputElement from "@/components/Loan/PrepaymentInputElement/PrepaymentInputElement";

import styles from "./CommonLoanCalculatorInput.module.css";

type Props = {
  loanCalculatorType: LoanCalculatorType;
  loanAmount: number;
  roi: string;
  tenure: Tenure;
  /** The month the loan begins, which every date in the schedule is built from. */
  startMonth: Dayjs;
  isValidForm: boolean;
  minAmount: number;
  maxAmount: number;
  stepAmount: number;
  minRoi: number;
  maxRoi: number;
  stepRoi: number;
  calculate: () => void;
  handleLoanAmountChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    amount?: string,
  ) => void;
  handleROIChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    roi?: string,
  ) => void;
  handleTenureYearsChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    years?: string,
  ) => void;
  handleTenureMonthsChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    months?: string,
  ) => void;
  handleStartMonthChange: (value: Dayjs | null) => void;
  getLoanAmountScale: (value: number) => number;
  getLoanAmountInverseScale: (value: number) => number;
  onSaveCalculations: () => void;
  /** Which figure is worked out from the others. Defaults to the EMI. */
  solveFor?: LoanSolveFor;
  onSolveForChange?: (solveFor: LoanSolveFor) => void;
  /** The EMI typed in, when solving for the tenure or the rate. */
  emiInput?: number;
  handleEmiInputChange?: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    amount?: string,
  ) => void;
  /** The solved rate or tenure, shown read-only in place of its input. */
  solvedRoi?: string;
  solvedTenure?: Tenure;
  solveError?: LoanSolveError;
  /** The first month's interest, for the "EMI too low" message. */
  minimumEmi?: number;
};

export const SOLVE_OPTIONS: {
  value: LoanSolveFor;
  label: string;
  hint: string;
}[] = [
  { value: "emi", label: "EMI", hint: "Find the EMI from the rate and tenure" },
  {
    value: "tenure",
    label: "Tenure",
    hint: "Find the tenure from the rate and EMI",
  },
  {
    value: "rate",
    label: "Interest rate",
    hint: "Find the rate from the EMI and tenure",
  },
];

const CommonLoanCalculatorInput = ({
  loanCalculatorType,
  loanAmount,
  roi,
  tenure,
  startMonth,
  isValidForm,
  minAmount,
  maxAmount,
  stepAmount,
  minRoi,
  maxRoi,
  stepRoi,
  calculate,
  handleLoanAmountChange,
  handleROIChange,
  handleTenureYearsChange,
  handleTenureMonthsChange,
  handleStartMonthChange,
  getLoanAmountScale,
  getLoanAmountInverseScale,
  onSaveCalculations,
  solveFor = "emi",
  onSolveForChange,
  emiInput = 0,
  handleEmiInputChange,
  solvedRoi,
  solvedTenure,
  solveError = null,
  minimumEmi = 0,
}: Props) => {
  const { formatAmount } = useCurrency();
  const { isSignedIn } = useAuth();

  const {
    isActiveLoanAmountButton,
    isActiveYearButton,
    isActiveMonthButton,
    isActiveROIButton,
    selectLoanAmount,
    selectYears,
    selectMonths,
    selectROI,
  } = useAmountSelection({
    loanAmount,
    tenure,
    roi,
    handleLoanAmountChange,
    handleROIChange,
    handleTenureYearsChange,
    handleTenureMonthsChange,
  });

  const errorCopy =
    solveError === "emi_too_low"
      ? solveFor === "tenure"
        ? `This EMI does not cover the first month's interest of ${formatAmount(
            Math.ceil(minimumEmi),
            0,
          )}, so the loan would never close. Raise the EMI.`
        : "This EMI repays less than you borrow over this tenure. Raise the EMI or the tenure."
      : solveError === "emi_too_high"
        ? "This EMI would need an interest rate above 100%. Lower the EMI or shorten the tenure."
        : null;

  const solvedTenureMonths = solvedTenure ? joinMonths(solvedTenure) : 0;

  return (
    <Section
      title={labels[loanCalculatorType].title}
      actions={
        // Saving needs a session, so the option only exists for a signed-in user.
        isSignedIn && (
          <ActionButton
            size="sm"
            variant="outline"
            startIcon={<BookmarkAddOutlinedIcon />}
            onClick={onSaveCalculations}
          >
            Save
          </ActionButton>
        )
      }
    >
      {onSolveForChange && (
        <div className={styles.solveFor}>
          <SegmentedTabs
            options={SOLVE_OPTIONS}
            value={solveFor}
            onChange={(value) => onSolveForChange(value as LoanSolveFor)}
            fullWidth
            ariaLabel="What to calculate"
          />
        </div>
      )}

      <InputElement
        value={loanAmount}
        buttonsData={defaultLoanAmount}
        label={labels[loanCalculatorType].loanAmount}
        placeholder={labels[loanCalculatorType].loanAmountPlaceholder}
        isPrice={true}
        handleChange={handleLoanAmountChange}
        isActiveShortcutButton={isActiveLoanAmountButton}
        selectShortcutButton={selectLoanAmount}
        getScale={getLoanAmountScale}
        getInverseScale={getLoanAmountInverseScale}
        step={stepAmount}
        min={minAmount}
        max={maxAmount}
      />

      {solveFor !== "emi" && handleEmiInputChange && (
        <InputElement
          value={emiInput}
          label="Monthly EMI"
          placeholder="45,000"
          isPrice={true}
          handleChange={handleEmiInputChange}
          step={1}
          min={0}
          max={Math.max(1000, Math.round(loanAmount / 4))}
        />
      )}

      {solveFor !== "rate" ? (
        <InputElement
          value={roi}
          buttonsData={defaultLoanInterestRates}
          label={labels[loanCalculatorType].roi}
          placeholder={labels[loanCalculatorType].roiPlaceholder}
          handleChange={handleROIChange}
          isActiveShortcutButton={isActiveROIButton}
          selectShortcutButton={selectROI}
          isROI
          step={stepRoi}
          min={minRoi}
          max={maxRoi / 4}
        />
      ) : (
        <div
          className={styles.solved}
          data-testid="solved-rate"
          aria-live="polite"
        >
          <span>{labels[loanCalculatorType].roi}</span>
          <strong>
            {!solveError && solvedRoi ? `${solvedRoi}% p.a.` : "—"}
          </strong>
        </div>
      )}

      {solveFor !== "tenure" ? (
        <TenureInputElement
          tenure={tenure}
          label={labels[loanCalculatorType].tenure}
          placeholderYears={labels[loanCalculatorType].tenureYearsPlaceholder}
          placeholderMonths={labels[loanCalculatorType].tenureMonthsPlaceholder}
          yearsData={defaultLoanTenureYears}
          monthsData={defaultLoanTenureMonths}
          handleYearChange={handleTenureYearsChange}
          handleMonthChange={handleTenureMonthsChange}
          isActiveYearButton={isActiveYearButton}
          isActiveMonthButton={isActiveMonthButton}
          selectYears={selectYears}
          selectMonths={selectMonths}
          showMonths
        />
      ) : (
        <div
          className={styles.solved}
          data-testid="solved-tenure"
          aria-live="polite"
        >
          <span>{labels[loanCalculatorType].tenure}</span>
          <strong>
            {!solveError && solvedTenureMonths
              ? formatTenure(solvedTenureMonths)
              : "—"}
          </strong>
        </div>
      )}

      {errorCopy && (
        <Alert
          className={styles.solveError}
          urgency="assertive"
          size="sm"
          tone="danger"
        >
          {errorCopy}
        </Alert>
      )}

      {/* A month, not a day: the schedule is built in whole months, so offering a day would
          imply a precision the calculation does not have. */}
      <div className={styles.startMonthField} data-testid="loan-start-month">
        <Label
          className={styles.startMonthLabel}
          htmlFor="loan-start-month-field"
        >
          Start month
        </Label>
        <MonthField
          id="loan-start-month-field"
          className={styles.startMonthInput}
          clearable={false}
          fullWidth
          max={dayjs().format("YYYY-MM")}
          onValueChange={(month) =>
            handleStartMonthChange(month ? dayjs(`${month}-01`) : null)
          }
          value={startMonth.format("YYYY-MM")}
        />
      </div>

      <PrepaymentInputElement />

      <ViewResultsButton onClick={calculate} disabled={!isValidForm} />
    </Section>
  );
};

export default CommonLoanCalculatorInput;
