"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/Elements";
import { SignedMoney } from "@/components/Stocks/Figures";
import { formatMonthOnly } from "@/helpers/dates";
import { formatPaise, formatPercent } from "@/helpers/money";
import type { PfMonth, PfYear } from "@/types/ProvidentFundTypes";

import styles from "./PfTables.module.css";

type Column<TRow> = { header: string; render: (row: TRow) => React.ReactNode };

/** A schedule: the period, then money in every other column. */
const Schedule = <TRow,>({
  label,
  period,
  rows,
  rowKey,
  columns,
}: {
  label: string;
  period: string;
  rows: TRow[];
  rowKey: (row: TRow) => string;
  columns: Column<TRow>[];
}) => (
  <TableContainer>
    <Table aria-label={label}>
      <TableHead>
        <TableRow>
          <TableCell>{period}</TableCell>
          {columns.slice(1).map(({ header }) => (
            <TableCell key={header} align="right">
              {header}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={rowKey(row)}>
            {columns.map(({ header, render }, index) =>
              index === 0 ? (
                <TableCell key={header} as="th" scope="row" className={styles.period}>
                  {render(row)}
                </TableCell>
              ) : (
                <TableCell key={header} align="right">
                  {render(row)}
                </TableCell>
              ),
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

/** A passbook balance that moved the account; the column is there only when one did. */
const adjusted = <TRow extends { adjustment: number }>(rows: TRow[]): Column<TRow>[] =>
  rows.some(({ adjustment }) => adjustment !== 0)
    ? [
        {
          header: "From passbook",
          render: ({ adjustment }) =>
            adjustment === 0 ? "-" : <SignedMoney paise={adjustment} />,
        },
      ]
    : [];

export const PfYearTable = ({ years }: { years: PfYear[] }) => (
  <Schedule
    label="Provident fund by financial year"
    period="Year"
    rows={years}
    rowKey={({ financialYear }) => financialYear}
    columns={[
      {
        header: "Year",
        render: ({ financialYear, isComplete }) =>
          isComplete ? financialYear : `${financialYear}, so far`,
      },
      { header: "Opening", render: ({ opening }) => formatPaise(opening) },
      {
        header: "Employee",
        render: ({ employee, voluntary }) => formatPaise(employee + voluntary),
      },
      { header: "Employer", render: ({ employer }) => formatPaise(employer) },
      {
        header: "Interest",
        render: ({ interest, ratePercent, isRateNotified }) =>
          `${formatPaise(interest)} (${formatPercent(ratePercent)}${isRateNotified ? "" : "*"})`,
      },
      ...adjusted(years),
      { header: "Closing", render: ({ closing }) => formatPaise(closing) },
      { header: "To pension", render: ({ pension }) => formatPaise(pension) },
    ]}
  />
);

export const PfMonthTable = ({ months }: { months: PfMonth[] }) => (
  <Schedule
    label="Provident fund by month"
    period="Month"
    rows={months}
    rowKey={({ month }) => month}
    columns={[
      { header: "Month", render: ({ month }) => formatMonthOnly(month) },
      {
        header: "Employee",
        render: ({ employee, voluntary }) => formatPaise(employee + voluntary),
      },
      { header: "Employer", render: ({ employer }) => formatPaise(employer) },
      { header: "Interest earned", render: ({ interest }) => formatPaise(interest) },
      ...adjusted(months),
      { header: "Balance", render: ({ balance }) => formatPaise(balance) },
      { header: "To pension", render: ({ pension }) => formatPaise(pension) },
    ]}
  />
);
