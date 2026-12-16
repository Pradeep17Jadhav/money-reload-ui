"use client";

import { useCallback, useMemo, useRef } from "react";
import CommonCalculatorInput from "../CommonCalculatorInput/CommonCalculatorInput";
import Workbench from "@/components/Calculator/Workbench/Workbench";
import { growthSchedule } from "@/sdk/finance/growth";
import type { GrowthKind } from "@/sdk/finance/growth";
import { useCalculator } from "@/hooks/Common/useCalculator";
import { CalculatorType } from "@/types/ConfigTypes";
import { LumpsumCalculatorSummaryProps } from "@/components/Lumpsum/LumpsumCalculatorSummary";
import { SIPCalculatorSummaryProps } from "@/components/SIP/SIPCalculatorSummary";
import { FDCalculatorSummaryProps } from "@/components/FD/FDCalculatorSummary";
import { RDCalculatorSummaryProps } from "@/components/RD/RDCalculatorSummary";
import {
  MAX_ROI,
  MIN_INVESTMENT,
  MIN_MONTHLY_INVESTMENT,
  MIN_ROI,
  ROI_STEP,
} from "@/constants/calculator";
import {
  getInitialInvestmentInverseScale,
  getInitialInvestmentMax,
  getInitialInvestmentScale,
  getInvestmentInverseScale,
  getInvestmentMax,
  getInvestmentScale,
} from "./constants";

import styles from "./CommonCalculator.module.css";

const GROWTH_KIND: Record<string, GrowthKind> = {
  [CalculatorType.SIP]: "sip",
  [CalculatorType.LUMPSUM]: "lumpsum",
  [CalculatorType.FD]: "fd",
  [CalculatorType.RD]: "rd",
};

type Props = {
  calculatorType: CalculatorType;
  Summary: React.ComponentType<
    LumpsumCalculatorSummaryProps &
      SIPCalculatorSummaryProps &
      RDCalculatorSummaryProps &
      FDCalculatorSummaryProps
  >;
};

const CommonCalculator = ({ calculatorType, Summary }: Props) => {
  const resultRef = useRef<HTMLDivElement>(null);
  const {
    isValidForm,
    resultsReady,
    initialInvestment,
    investment,
    yearlyInvestment,
    totalInvestment,
    roi,
    tenure,
    profit,
    maturityValue,
    timesMultiplied,
    haveInitialInvestment,
    stepUpPercentage,
    haveStepUp,
    setHaveStepUp,
    setHaveInitialInvestment,
    calculate,
    handleStepUpChange,
    handleInvestmentChange,
    handleInitialInvestmentChange,
    handleROIChange,
    handleTenureYearsChange,
    handleTenureMonthsChange,
  } = useCalculator({ calculatorType });

  const handleCalculateBtnClick = useCallback(() => {
    calculate();
    resultRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [calculate]);

  /*
   * The year-by-year schedule, built from the same inputs and the same sdk maths as the
   * headline, so the table's last row is the maturity value shown above it. Mirrors
   * `useCalculator`: a SIP's opening amount only counts while its toggle is on; an RD's
   * always does.
   */
  const schedule = useMemo(() => {
    const kind = GROWTH_KIND[calculatorType];
    if (!kind || !resultsReady || !isValidForm) return [];
    const stepUp = parseFloat(stepUpPercentage);
    return growthSchedule({
      kind,
      amount: investment,
      initialAmount:
        kind === "rd"
          ? initialInvestment
          : kind === "sip" && haveInitialInvestment
            ? initialInvestment
            : 0,
      rate: parseFloat(roi),
      tenure,
      stepUpPercent: kind === "sip" && haveStepUp && stepUp > 0 ? stepUp : 0,
    });
  }, [
    calculatorType,
    resultsReady,
    isValidForm,
    investment,
    initialInvestment,
    haveInitialInvestment,
    roi,
    tenure,
    stepUpPercentage,
    haveStepUp,
  ]);

  const minAmount =
    calculatorType === CalculatorType.SIP ||
    calculatorType === CalculatorType.RD
      ? MIN_MONTHLY_INVESTMENT
      : MIN_INVESTMENT;

  const input = useMemo(
    () => (
      <CommonCalculatorInput
        isValidForm={isValidForm}
        calculatorType={calculatorType}
        investment={investment}
        initialInvestment={initialInvestment}
        roi={roi}
        tenure={tenure}
        minInitialAmount={0}
        maxInitialAmount={getInitialInvestmentMax()}
        stepInitialAmount={1}
        minAmount={minAmount}
        maxAmount={getInvestmentMax(calculatorType)}
        stepAmount={1}
        minRoi={MIN_ROI}
        maxRoi={MAX_ROI}
        stepRoi={ROI_STEP}
        stepUpPercentage={stepUpPercentage}
        haveInitialInvestment={haveInitialInvestment}
        haveStepUp={haveStepUp}
        setHaveStepUp={setHaveStepUp}
        handleStepUpChange={handleStepUpChange}
        setHaveInitialInvestment={setHaveInitialInvestment}
        handleInitialInvestmentChange={handleInitialInvestmentChange}
        handleInvestmentChange={handleInvestmentChange}
        handleROIChange={handleROIChange}
        handleTenureYearsChange={handleTenureYearsChange}
        handleTenureMonthsChange={handleTenureMonthsChange}
        onCalculate={handleCalculateBtnClick}
        getInitialInvestmentScale={getInitialInvestmentScale()}
        getInitialInvestmentInverseScale={getInitialInvestmentInverseScale()}
        getInvestmentScale={getInvestmentScale(calculatorType)}
        getInvestmentInverseScale={getInvestmentInverseScale(calculatorType)}
      />
    ),
    [
      isValidForm,
      calculatorType,
      investment,
      initialInvestment,
      roi,
      tenure,
      minAmount,
      stepUpPercentage,
      haveInitialInvestment,
      haveStepUp,
      setHaveStepUp,
      handleStepUpChange,
      setHaveInitialInvestment,
      handleInitialInvestmentChange,
      handleInvestmentChange,
      handleROIChange,
      handleTenureYearsChange,
      handleTenureMonthsChange,
      handleCalculateBtnClick,
    ],
  );

  return (
    <div className={styles.container}>
      <Workbench
        inputs={input}
        results={
          <Summary
            schedule={schedule}
            isValidForm={isValidForm}
            resultsReady={resultsReady}
            haveInitialInvestment={haveInitialInvestment}
            haveStepUp={haveStepUp}
            stepUpPercentage={stepUpPercentage}
            profit={profit}
            maturityValue={maturityValue}
            timesMultiplied={timesMultiplied}
            initialInvestment={initialInvestment}
            investment={investment}
            monthlyInvestment={investment}
            yearlyInvestment={yearlyInvestment}
            totalInvestment={totalInvestment}
            ref={resultRef}
          />
        }
      />
    </div>
  );
};

export default CommonCalculator;
