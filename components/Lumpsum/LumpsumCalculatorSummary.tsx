"use client";

import { Ref } from "react";
import ReturnsSummary from "@/components/Calculator/ReturnsSummary/ReturnsSummary";
import { useCurrency } from "@/contexts/currency";

export type LumpsumCalculatorSummaryProps = {
  isValidForm: boolean;
  resultsReady: boolean;
  investment: number;
  profit: number;
  maturityValue: number;
  timesMultiplied: number;
  ref?: Ref<HTMLDivElement>;
};

const LumpsumCalculatorSummary = ({
  isValidForm,
  resultsReady,
  investment,
  profit,
  maturityValue,
  timesMultiplied,
  ref,
}: LumpsumCalculatorSummaryProps) => {
  const { formatAmount } = useCurrency();

  return (
    <ReturnsSummary
      id="lumpsumCalculator"
      ref={ref}
      isValidForm={isValidForm}
      resultsReady={resultsReady}
      maturityValue={maturityValue}
      invested={investment}
      investedLabel="Lumpsum Investment"
      returns={profit}
      returnsLabel="Profit"
      timesMultiplied={timesMultiplied}
      investmentLines={[
        { label: "Lumpsum Investment", value: formatAmount(investment) },
      ]}
    />
  );
};

export default LumpsumCalculatorSummary;
