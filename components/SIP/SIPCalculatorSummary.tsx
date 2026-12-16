"use client";

import { Ref } from "react";
import ReturnsSummary from "@/components/Calculator/ReturnsSummary/ReturnsSummary";
import type { SummaryLine } from "@/components/Calculator/ReturnsSummary/ReturnsSummary";
import { useCurrency } from "@/contexts/currency";

export type SIPCalculatorSummaryProps = {
  isValidForm: boolean;
  resultsReady: boolean;
  haveInitialInvestment: boolean;
  haveStepUp: boolean;
  stepUpPercentage: string;
  initialInvestment: number;
  monthlyInvestment: number;
  yearlyInvestment: number;
  totalInvestment: number;
  profit: number;
  maturityValue: number;
  timesMultiplied: number;
  ref?: Ref<HTMLDivElement>;
};

const SIPCalculatorSummary = ({
  isValidForm,
  resultsReady,
  haveInitialInvestment,
  haveStepUp,
  stepUpPercentage,
  initialInvestment,
  monthlyInvestment,
  yearlyInvestment,
  totalInvestment,
  profit,
  maturityValue,
  timesMultiplied,
  ref,
}: SIPCalculatorSummaryProps) => {
  const { formatAmount } = useCurrency();

  const lines: SummaryLine[] = [
    ...(haveInitialInvestment
      ? [
          {
            label: "Initial Investment",
            value: formatAmount(initialInvestment),
          },
        ]
      : []),
    { label: "Monthly Investment", value: formatAmount(monthlyInvestment) },
    { label: "Annual Investment", value: formatAmount(yearlyInvestment) },
    { label: "Total Investment", value: formatAmount(totalInvestment) },
    ...(haveStepUp
      ? [{ label: "Annual Step Up", value: `${stepUpPercentage}%` }]
      : []),
  ];

  return (
    <ReturnsSummary
      id="sipCalculator"
      ref={ref}
      isValidForm={isValidForm}
      resultsReady={resultsReady}
      maturityValue={maturityValue}
      invested={totalInvestment}
      investedLabel="Total Investment"
      returns={profit}
      returnsLabel="Profit"
      timesMultiplied={timesMultiplied}
      investmentLines={lines}
    />
  );
};

export default SIPCalculatorSummary;
