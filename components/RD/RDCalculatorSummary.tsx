"use client";

import { Ref } from "react";
import ReturnsSummary from "@/components/Calculator/ReturnsSummary/ReturnsSummary";
import { useCurrency } from "@/contexts/currency";
import type { GrowthRow } from "@/sdk/finance/growth";

export type RDCalculatorSummaryProps = {
  /** Year-by-year values for the growth chart and table. */
  schedule?: GrowthRow[];
  isValidForm: boolean;
  resultsReady: boolean;
  investment: number;
  yearlyInvestment: number;
  totalInvestment: number;
  profit: number;
  maturityValue: number;
  timesMultiplied: number;
  ref?: Ref<HTMLDivElement>;
};

const RDCalculatorSummary = ({
  isValidForm,
  resultsReady,
  investment: monthlyInvestment,
  yearlyInvestment,
  totalInvestment,
  profit,
  maturityValue,
  timesMultiplied,
  schedule,
  ref,
}: RDCalculatorSummaryProps) => {
  const { formatAmount } = useCurrency();

  return (
    <ReturnsSummary
      schedule={schedule}
      id="rdCalculator"
      ref={ref}
      isValidForm={isValidForm}
      resultsReady={resultsReady}
      maturityValue={maturityValue}
      invested={totalInvestment}
      investedLabel="Total Investment"
      returns={profit}
      returnsLabel="Interest"
      timesMultiplied={timesMultiplied}
      investmentLines={[
        { label: "Monthly Investment", value: formatAmount(monthlyInvestment) },
        { label: "Annual Investment", value: formatAmount(yearlyInvestment) },
        { label: "Total Investment", value: formatAmount(totalInvestment) },
      ]}
    />
  );
};

export default RDCalculatorSummary;
