"use client";

import { Ref } from "react";
import ReturnsSummary from "@/components/Calculator/ReturnsSummary/ReturnsSummary";
import { useCurrency } from "@/contexts/currency";
import type { GrowthRow } from "@/sdk/finance/growth";

export type FDCalculatorSummaryProps = {
  /** Year-by-year values for the growth chart and table. */
  schedule?: GrowthRow[];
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
  schedule,
  ref,
}: FDCalculatorSummaryProps) => {
  const { formatAmount } = useCurrency();

  return (
    <ReturnsSummary
      schedule={schedule}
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
