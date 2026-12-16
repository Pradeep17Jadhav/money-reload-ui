"use client";

import { Ref } from "react";
import ReturnsSummary from "@/components/Calculator/ReturnsSummary/ReturnsSummary";
import { useCurrency } from "@/contexts/currency";

export type FDCalculatorSummaryProps = {
  isValidForm: boolean;
  resultsReady: boolean;
  investment: number;
  profit: number;
  maturityValue: number;
  timesMultiplied: number;
  ref?: Ref<HTMLDivElement>;
};

const FDCalculatorSummary = ({
  isValidForm,
  resultsReady,
  investment,
  profit,
  maturityValue,
  timesMultiplied,
  ref,
}: FDCalculatorSummaryProps) => {
  const { formatAmount } = useCurrency();

  return (
    <ReturnsSummary
      id="fdCalculator"
      ref={ref}
      isValidForm={isValidForm}
      resultsReady={resultsReady}
      maturityValue={maturityValue}
      invested={investment}
      investedLabel="Investment"
      returns={profit}
      returnsLabel="Interest"
      timesMultiplied={timesMultiplied}
      investmentLines={[
        { label: "Invested Amount", value: formatAmount(investment) },
      ]}
    />
  );
};

export default FDCalculatorSummary;
