"use client";

import classnames from "classnames";
import Link from "next/link";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import SummaryList from "@/components/Summary/SummaryList/SummaryList";
import { PATHS } from "@/constants/path";
import { formatPaise } from "@/helpers/money";
import type { SalaryYear } from "@/types/SalaryTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "./SalaryImport.module.css";

type Props = {
  salary: SalaryYear;
  /** The tax of the calculator, in paise. */
  tax: number;
  /** The tax is on other income as well. */
  hasOtherIncome: boolean;
};

/** What is left of the imported salary once the tax of the calculator is paid. */
const SalaryTakeHome = ({ salary, tax, hasOtherIncome }: Props) => {
  const { year, financialYear, employers } = salary;
  const pf = year.employeePf + year.voluntaryPf;
  const other = year.professionalTax + year.otherDeductions;
  // The saved take-home already has the saved TDS taken off; the tax here replaces it.
  const beforeTax = year.takeHome + year.incomeTax;
  const afterTax = beforeTax - tax;
  const left = tax - year.incomeTax;

  return (
    <section
      className={classnames(shared.panel, styles.panel)}
      aria-label={`Take-home of ${financialYear}`}
      data-testid="salary-take-home"
    >
      <PanelHead title={`Your ${financialYear} take-home`} hint={employers.join(", ")} />
      <FactGrid
        size="lg"
        facts={[
          { label: "After tax", value: formatPaise(afterTax), testId: "take-home-after-tax" },
          { label: "Average a month", value: formatPaise(Math.round(afterTax / 12)) },
          {
            label: left < 0 ? "TDS above this tax" : "Tax not deducted yet",
            value: formatPaise(Math.abs(left)),
            note: `${formatPaise(year.incomeTax)} TDS in your salary`,
          },
        ]}
      />
      <SummaryList
        title="How it is worked out"
        entries={[
          { label: "Salary", value: formatPaise(year.gross) },
          { label: "Bonuses", value: formatPaise(year.bonus) },
          { label: "Your PF contribution", value: `- ${formatPaise(pf)}` },
          { label: "Professional tax and other deductions", value: `- ${formatPaise(other)}` },
          { label: "Take-home before income tax", value: formatPaise(beforeTax) },
          {
            label: "Income tax",
            description: hasOtherIncome
              ? "On your salary, bonuses and other income"
              : "On your salary and bonuses",
            value: `- ${formatPaise(tax)}`,
          },
        ]}
      />
      <p className={shared.muted}>
        The new regime gives no deduction for your PF or professional tax, so the tax is on the full
        salary and bonuses, less the standard deduction. Months to come count at your current pay.{" "}
        <Link href={PATHS.SALARY}>Change your salary</Link>
      </p>
    </section>
  );
};

export default SalaryTakeHome;
