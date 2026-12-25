"use client";

import { Ref, useMemo } from "react";
import { Text } from "uireload";
import Section from "@/components/Section/Section";
import { formatPrice } from "@/helpers/price";
import { PAISE_PER_RUPEE } from "@/helpers/money";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/Elements";
import { Budget, CalculatedTaxSlab, ITOtherTax } from "@/types/ConfigTypes";
import SummaryList, {
  type SummaryEntry,
} from "@/components/Summary/SummaryList/SummaryList";
import AmountBanner from "@/components/Summary/AmountBanner/AmountBanner";
import ProgressChart, { BarData } from "@/components/Charts/ProgressChart";

import styles from "./IncomeTaxSummary.module.css";

type Props = {
  income: number;
  /** Integer paise. Everything the additional-income lines come to, taxed after the salary. */
  additionalIncomeTotal?: number;
  resultsReady: boolean;
  budget: Budget;
  taxLiabilityRef?: Ref<HTMLDivElement>;
  getTaxCalculationSummary: () => {
    marginalRelief: number;
    rebate: number;
    totalIncomeTax: number;
    incomeAfterDeductions: number;
    applicableTaxSlabs: CalculatedTaxSlab[];
    otherTaxes: ITOtherTax[];
    standardDeduction: number;
    /** The side income, whole rupees. */
    additionalIncome: number;
    /** Slab tax on the salary's taxable income. */
    taxOnIncome: number;
    /** Slab tax on the additional income. */
    taxOnAdditionalIncome: number;
  };
};

const IncomeTaxSummary = ({
  income,
  additionalIncomeTotal = 0,
  resultsReady,
  budget,
  taxLiabilityRef,
  getTaxCalculationSummary,
}: Props) => {
  const {
    marginalRelief,
    rebate,
    totalIncomeTax,
    incomeAfterDeductions,
    applicableTaxSlabs,
    otherTaxes,
    standardDeduction,
    additionalIncome,
    taxOnIncome,
    taxOnAdditionalIncome,
  } = getTaxCalculationSummary();

  /**
   * The slab tax after the rebate and any marginal relief — what is actually payable before the
   * cess and other taxes on top.
   *
   * Not simply the two splits added together: the rebate and the relief are both measured against
   * the two incomes **as one figure**, so they belong to the combined bill rather than to either
   * half of it. They are shown on their own lines below, which is what makes the arithmetic here
   * checkable rather than a number that appears to disagree with the two above it.
   */
  const applicableIncomeTax =
    totalIncomeTax +
    rebate +
    marginalRelief -
    otherTaxes.reduce((acc, { applicableTax }) => acc + applicableTax, 0);

  const barsData: BarData[] = useMemo(
    () => [
      {
        label: "After Tax Income",
        fill: "var(--primary-blue)",
        value: income - totalIncomeTax,
      },
      {
        label: "Income Tax",
        fill: "var(--loss)",
        value: totalIncomeTax,
      },
    ],
    [income, totalIncomeTax]
  );

  const rupees = (amount: number) => `₹${formatPrice(amount)}`;
  const taken = (amount: number) => `- ₹${formatPrice(amount)}`;

  /*
   * The additional income is listed apart from the salary, because it is taxed differently: the
   * salary takes the lower slabs first and the additional income only reaches what is left.
   */
  const incomeDetails: SummaryEntry[] = [
    { label: "Annual Income", value: rupees(income) },
  ];
  if (income) {
    incomeDetails.push(
      {
        label: "Standard Deduction",
        value: taken(standardDeduction),
        tone: "success",
      },
      {
        label: "Income After Deductions",
        value: rupees(incomeAfterDeductions),
      },
    );
  }
  if (additionalIncomeTotal) {
    incomeDetails.push({
      label: "Additional Income",
      value: rupees(additionalIncomeTotal / PAISE_PER_RUPEE),
      testId: "summary-additional-income",
    });
  }

  const taxDetails: SummaryEntry[] = [
    { label: "Taxable Income", value: rupees(incomeAfterDeductions) },
    ...(additionalIncome
      ? [
          {
            label: "Taxable Additional Income",
            value: rupees(additionalIncome),
            testId: "summary-taxable-additional",
          },
        ]
      : []),
    {
      label: "Tax on Income",
      value: taken(taxOnIncome),
      tone: "danger",
      testId: "summary-tax-on-income",
    },
    {
      label: "Tax on Additional Income",
      value: taken(taxOnAdditionalIncome),
      tone: "danger",
      testId: "summary-tax-on-additional",
    },
    {
      label: "Total Applicable Income Tax",
      value: taken(applicableIncomeTax),
      tone: "danger",
      testId: "summary-applicable-income-tax",
    },
  ];
  if (rebate) {
    taxDetails.push({
      label: `Rebate upto ₹${budget.rebate.amount}`,
      value: taken(rebate),
      tone: "success",
    });
  }
  if (marginalRelief) {
    taxDetails.push({
      label: "Marginal Relief",
      value: taken(marginalRelief),
      tone: "success",
    });
  }
  otherTaxes.forEach(({ name, taxPercent, applicableTax }) =>
    taxDetails.push({
      label: `${name} (${taxPercent}%)`,
      value: taken(applicableTax),
      tone: "danger",
    }),
  );

  const afterTax: SummaryEntry[] = [
    { label: "Yearly Income", value: rupees(income - totalIncomeTax) },
    // The additional income after its own share of the slabs, which has its own rate.
    ...(additionalIncome
      ? [
          {
            label: "Yearly Additional Income",
            value: rupees(additionalIncome - taxOnAdditionalIncome),
            testId: "summary-yearly-additional",
          },
        ]
      : []),
    { label: "Monthly Income Tax", value: rupees(totalIncomeTax / 12) },
    {
      label: "Monthly After Tax Income",
      value: rupees((income - totalIncomeTax) / 12),
    },
    {
      label: "Tax In percent w.r.t. Income",
      value: `${((totalIncomeTax / income) * 100).toFixed(2)} %`,
    },
  ];

  return (
    <div className={styles.container}>
      <AmountBanner
        amount={totalIncomeTax}
        prefix="Tax Liability"
        ref={taxLiabilityRef}
      />
      <Section title="Summary of Tax">
        <SummaryList title="Income Details" entries={incomeDetails} />
        {resultsReady && !!applicableTaxSlabs.length && (
          <div>
            <Text
              as="h4"
              className={styles.tableTitle}
              overline
              tone="subtle"
              weight="semibold"
            >
              Tax Slabs Calculation
            </Text>
            <TableContainer raised>
              <Table aria-label="Tax slabs">
                <TableHead>
                  <TableRow>
                    <TableCell>Tax Slab</TableCell>
                    <TableCell align="right">Tax Rate</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {applicableTaxSlabs.map((row) => (
                    <TableRow
                      key={row.taxInPercent}
                    >
                      <TableCell as="th" scope="row">
                        {`₹${formatPrice(row.incomeFrom)} to ₹${formatPrice(
                          row.incomeTo
                        )}`}
                      </TableCell>
                      <TableCell align="right">{`${row.taxInPercent}%`}</TableCell>
                      <TableCell align="right">
                        {`₹${formatPrice(row.applicableTax)}`}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        )}
        {resultsReady && !!income && (
          <>
            <SummaryList title="Income Tax Calculation" entries={taxDetails} />
            <SummaryList title="After Tax Facts" entries={afterTax} />
          </>
        )}

        <ProgressChart
          show={resultsReady}
          id="incomeTaxCalculator"
          barsData={barsData}
        />
      </Section>
    </div>
  );
};

export default IncomeTaxSummary;
