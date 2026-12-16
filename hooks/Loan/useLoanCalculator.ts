import {
  ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import {
  getUpdatedInterestRateWithValidation,
  getUpdatedNumberWithValidation,
} from "@/helpers/price";
import { Tenure, LoanCalculatorType } from "@/types/ConfigTypes";
import { sanitizeROI, toDecimal } from "@/helpers/numbers";
import { MAX_ROI, MIN_LOAN_AMOUNT, MIN_ROI } from "@/constants/calculator";
import {
  joinMonths,
  minimumViableEmi,
  solveAnnualRate,
  solveTenureMonths,
  splitMonths,
  summariseLoan,
} from "@/sdk/finance/loan";
import type { LoanSolveFor } from "@/sdk/finance/loan";
import { trackCalculateEvent } from "@/helpers/analytics";
import { getDefaultLoanValues } from "./constants";
import { useCurrency } from "@/contexts/currency";
import type { Currency } from "@/contexts/currency";
import { getMaxLoanAmountByCurrency } from "@/components/Common/LoanCalculator/CommonLoanCalculator/constants";

type Props = {
  loanCalculatorType: LoanCalculatorType;
};

/** The four terms a loan is defined by, applied together when restoring a scenario. */
export type LoanTerms = {
  loanAmount: number;
  /** A string, because that is what the rate input holds while it is being typed. */
  roi: string;
  tenure: Tenure;
  startMonth: Dayjs;
};

const initialTenure = {
  years: 20,
  months: 0,
  days: 0,
};

/**
 * Why the figure being solved for could not be worked out. Copy for the UI lives in the
 * input component; this is the stable reason.
 */
export type LoanSolveError = "emi_too_low" | "emi_too_high" | null;

/** The longest tenure a solved loan may run to, matching the tenure input's own cap. */
const MAX_SOLVED_TENURE_MONTHS = 100 * 12 + 11;

/**
 * The loan the schedule is actually built from, once the unknown figure has been solved.
 *
 * In EMI mode this is simply the inputs. In tenure mode the tenure comes from the EMI and
 * is rounded **up** to whole months, with the typed EMI kept as the instalment so the last
 * month absorbs the remainder. In rate mode the rate comes from the EMI and is held to the
 * two decimals the rate input and the saved scenario both use.
 */
export const resolveLoanTerms = ({
  solveFor,
  loanAmount,
  roi,
  tenure,
  emiInput,
}: {
  solveFor: LoanSolveFor;
  loanAmount: number;
  roi: string;
  tenure: Tenure;
  emiInput: number;
}): {
  roi: string;
  tenure: Tenure;
  /** The instalment to run the schedule on, when it is not the one the tenure implies. */
  fixedEmi?: number;
  /** The exact, unrounded tenure in months, when it was solved. */
  exactMonths?: number;
  error: LoanSolveError;
} => {
  if (solveFor === "tenure") {
    const solved = solveTenureMonths(loanAmount, parseFloat(roi), emiInput);
    if (!solved.ok) {
      return {
        roi,
        tenure: { years: 0, months: 0, days: 0 },
        error: solved.reason === "emi_too_low" ? "emi_too_low" : null,
      };
    }
    // A hair of floating-point noise must not add a whole month to an exact answer.
    const months = Math.min(
      MAX_SOLVED_TENURE_MONTHS,
      Math.ceil(solved.value - 1e-6),
    );
    return {
      roi,
      tenure: { ...splitMonths(months), days: 0 },
      fixedEmi: emiInput,
      exactMonths: solved.value,
      error: null,
    };
  }

  if (solveFor === "rate") {
    const solved = solveAnnualRate(loanAmount, emiInput, joinMonths(tenure));
    if (!solved.ok) {
      return {
        roi: "",
        tenure,
        error: solved.reason === "invalid_input" ? null : solved.reason,
      };
    }
    return { roi: sanitizeROI(solved.value.toFixed(2)), tenure, error: null };
  }

  return { roi, tenure, error: null };
};

export const useLoanCalculator = ({ loanCalculatorType }: Props) => {
  const { currency, setCurrency } = useCurrency();
  const { defaultLoanAmount, defaultRoi } = getDefaultLoanValues(
    loanCalculatorType,
    currency,
  );
  /** See {@link applyScenario}. A ref, so arming it never schedules a render. */
  const isRestoringRef = useRef(false);
  const [resultsReady, setResultsReady] = useState(false);
  const [isValidForm, setIsValidForm] = useState(false);
  const [loanAmount, setLoanAmount] = useState<number>(defaultLoanAmount);
  const [totalPayment, setTotalPayment] = useState(0);
  const [roi, setRoi] = useState<string>(defaultRoi);
  const [emi, setEmi] = useState(0);
  const [tenure, setTenure] = useState<Tenure>(initialTenure);
  const [interestPaid, setInterestPaid] = useState(0);
  const [timesPaid, setTimesPaid] = useState(0);
  /**
   * The month the loan begins. A loan taken out earlier than today still needs a
   * schedule, so this drives the amortisation, the prepayments and the dates shown
   * in the summary rather than assuming the current month.
   */
  const [startMonth, setStartMonth] = useState<Dayjs>(dayjs().startOf("month"));
  /** Which figure the calculator works out. EMI is the classic, and the default. */
  const [solveFor, setSolveForState] = useState<LoanSolveFor>("emi");
  /** The EMI the user typed, used when solving for the tenure or the rate. */
  const [emiInput, setEmiInput] = useState<number>(0);

  const resolved = useMemo(
    () => resolveLoanTerms({ solveFor, loanAmount, roi, tenure, emiInput }),
    [emiInput, loanAmount, roi, solveFor, tenure],
  );
  const effectiveRoi = resolved.roi;
  const effectiveTenure = resolved.tenure;

  const calculateLoan = useCallback(() => {
    const totalMonths = joinMonths(effectiveTenure);
    const summary = summariseLoan(
      loanAmount,
      parseFloat(effectiveRoi),
      totalMonths,
    );
    const emi = resolved.fixedEmi ?? summary.emi;

    setEmi(emi);
    setInterestPaid(Math.round(summary.totalInterest));
    setIsValidForm(true);
    setTimesPaid(toDecimal(summary.timesPaid));
    setTotalPayment(toDecimal(summary.totalPayment));
  }, [effectiveRoi, effectiveTenure, loanAmount, resolved.fixedEmi]);

  const calculate = useCallback(
    (valid?: boolean) => {
      if (!isValidForm && !valid) return;

      switch (loanCalculatorType) {
        case LoanCalculatorType.HOME: {
          calculateLoan();
          break;
        }
        case LoanCalculatorType.CAR: {
          calculateLoan();
          break;
        }
        case LoanCalculatorType.PERSONAL: {
          calculateLoan();
          break;
        }
      }
      trackCalculateEvent(LoanCalculatorType.COMMON);
      setResultsReady(true);
    },
    [calculateLoan, isValidForm, loanCalculatorType],
  );

  const handleLoanAmountChange = useCallback(
    (
      e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      amount?: string,
    ) => {
      const newInvestment = e?.target.value || amount || "0";
      setLoanAmount((currInvestment) =>
        getUpdatedNumberWithValidation(
          newInvestment,
          currInvestment,
          true,
          MIN_LOAN_AMOUNT,
          getMaxLoanAmountByCurrency(currency),
        ),
      );
    },
    [currency],
  );

  const handleROIChange = useCallback(
    (e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, roi?: string) => {
      const newROIInput = e?.target.value || roi || "";
      const sanitizedROI = sanitizeROI(newROIInput);
      setRoi((currROI) =>
        getUpdatedInterestRateWithValidation(
          sanitizedROI,
          currROI,
          MIN_ROI,
          MAX_ROI,
        ),
      );
    },
    [],
  );

  const handleTenureYearsChange = useCallback(
    (
      e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      years?: string,
    ) => {
      const newTenureYears = e?.target.value || years || "0";
      setTenure((tenure) => ({
        ...tenure,
        years: getUpdatedNumberWithValidation(
          newTenureYears,
          tenure.years,
          false,
          0,
          100,
        ),
      }));
    },
    [],
  );

  const handleTenureMonthsChange = useCallback(
    (
      e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      months?: string,
    ) => {
      const newInvestmentPeriod = e?.target.value || months || "0";
      setTenure((tenure) => ({
        ...tenure,
        months: getUpdatedNumberWithValidation(
          newInvestmentPeriod,
          tenure.months,
          false,
          0,
          11,
        ),
      }));
    },
    [],
  );

  const handleEmiInputChange = useCallback(
    (
      e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      amount?: string,
    ) => {
      const newEmi = e?.target.value || amount || "0";
      setEmiInput((current) =>
        getUpdatedNumberWithValidation(
          newEmi,
          current,
          true,
          0,
          getMaxLoanAmountByCurrency(currency),
        ),
      );
    },
    [currency],
  );

  /**
   * Switches the figure being solved for, carrying the current loan across so the screen
   * shows the same loan in the new mode rather than jumping to unrelated defaults.
   */
  const setSolveFor = useCallback(
    (next: LoanSolveFor) => {
      if (next === solveFor) {
        return;
      }
      if (solveFor === "emi" && emi > 0) {
        // Rounded up, never down: a rupee less would stretch the loan by a month.
        setEmiInput(Math.ceil(emi - 1e-6));
      }
      if (solveFor !== "emi") {
        // The solved figure becomes an input again, so the loan on screen stays the same.
        if (effectiveRoi && parseFloat(effectiveRoi) > 0) {
          setRoi(effectiveRoi);
        }
        if (joinMonths(effectiveTenure) > 0) {
          setTenure(effectiveTenure);
        }
      }
      setSolveForState(next);
    },
    [effectiveRoi, effectiveTenure, emi, solveFor],
  );

  const handleStartMonthChange = useCallback((value: Dayjs | null) => {
    if (!value) {
      return;
    }
    // Normalised to the first of the month, so a day picked mid-month cannot
    // shift the schedule by a few weeks.
    setStartMonth(value.startOf("month"));
  }, []);

  /**
   * Replaces the loan terms, and the currency they were quoted in, in one go.
   *
   * One callback rather than five calls because a scenario has to land whole. Setting
   * them one at a time would run the calculation effect on each partial loan, so the
   * summary would briefly show a 20-year EMI on a loan about to become a 7-year one.
   */
  const applyScenario = useCallback(
    (scenario: { currency: Currency; terms: LoanTerms }) => {
      const isCurrencyChanging = scenario.currency !== currency;

      /*
       * Marked *before* the state changes, because changing the currency re-runs the
       * effect that resets the amount and the rate to that currency's defaults — and
       * that reset must not land on the terms being restored. Marked only when the
       * currency really moves, so the flag cannot outlive the one effect run it exists
       * to disarm.
       */
      isRestoringRef.current = isCurrencyChanging;

      if (isCurrencyChanging) {
        setCurrency(scenario.currency);
      }

      // A saved scenario stores the loan's terms, so it always comes back in EMI mode.
      setSolveForState("emi");
      setLoanAmount(scenario.terms.loanAmount);
      setRoi(scenario.terms.roi);
      setTenure(scenario.terms.tenure);
      setStartMonth(scenario.terms.startMonth);
    },
    [currency, setCurrency],
  );

  useEffect(() => {
    if (isRestoringRef.current) {
      // This run is a restored scenario's own currency change talking, not the user
      // picking a currency off the navbar, so the defaults must not overwrite it.
      isRestoringRef.current = false;
      return;
    }
    setRoi(defaultRoi);
    setLoanAmount(defaultLoanAmount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency, loanCalculatorType]);

  /**
   * Results are live on every screen size. Older builds waited for a CALCULATE tap on
   * phones; v2 recalculates as the user types and offers a "View results" jump instead.
   */
  useEffect(() => {
    setResultsReady(false);
    const hasEmi = solveFor === "emi" || emiInput > 0;
    if (
      !loanAmount ||
      !hasEmi ||
      resolved.error ||
      (!parseFloat(effectiveRoi) && solveFor !== "rate") ||
      !joinMonths(effectiveTenure)
    ) {
      setIsValidForm(false);
      setTotalPayment(0);
      setEmi(0);
      setInterestPaid(0);
      setTimesPaid(0);
      return;
    }
    setIsValidForm(true);
    calculate(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    loanAmount,
    effectiveRoi,
    effectiveTenure,
    emiInput,
    solveFor,
    resolved.error,
  ]);

  return {
    resultsReady,
    isValidForm,
    loanAmount,
    totalPaid: totalPayment,
    roi,
    tenure,
    interestPaid,
    timesPaid,
    emi,
    startMonth,
    calculate,
    handleLoanAmountChange,
    handleROIChange,
    handleTenureYearsChange,
    handleTenureMonthsChange,
    handleStartMonthChange,
    applyScenario,
    solveFor,
    setSolveFor,
    emiInput,
    handleEmiInputChange,
    effectiveRoi,
    effectiveTenure,
    fixedEmi: resolved.fixedEmi,
    exactSolvedMonths: resolved.exactMonths,
    solveError: resolved.error,
    minimumEmi: minimumViableEmi(loanAmount, parseFloat(roi) || 0),
  };
};
