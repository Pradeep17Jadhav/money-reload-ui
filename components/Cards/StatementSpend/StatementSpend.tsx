"use client";

import { Accordion } from "uireload";
import { formatDateOnly, formatMonthOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import type { CardStatement } from "@/types/FinanceTypes";

import styles from "./StatementSpend.module.css";

const Line = ({ label, detail, amount }: { label: string; detail?: string; amount: number | null }) => (
  <li className={styles.line}>
    <span className={styles.label}>
      {label}
      {detail ? <span className={styles.detail}>{detail}</span> : null}
    </span>
    <span className={styles.amount}>{amount === null ? "-" : formatPaise(amount)}</span>
  </li>
);

/** What the header of one bill says about it before it is opened. */
const summaryOf = (statement: CardStatement): string => {
  const added = `${formatPaise(statement.registeredAmount)} in your expenses`;

  if (statement.bill === null) {
    return `Bill not added yet · ${added}`;
  }

  return statement.unregisteredAmount > 0
    ? `${added} · ${formatPaise(statement.unregisteredAmount)} unregistered`
    : added;
};

/** A card's purchases, grouped under the bill each one falls on. */
const StatementSpend = ({ statements }: { statements: CardStatement[] }) => {
  if (statements.length === 0) {
    return null;
  }

  return (
    <section className={styles.root} data-testid="card-statements">
      <h3 className={styles.title}>Spending by bill</h3>
      <Accordion
        size="sm"
        items={statements.map((statement) => ({
          id: statement.month,
          title: `${formatMonthOnly(statement.month)} bill${
            statement.bill ? ` · ${formatPaise(statement.bill.amount)}` : ""
          }`,
          description: summaryOf(statement),
          children: (
            <ul className={styles.list}>
              {statement.expenses.map((expense) => (
                <Line
                  key={expense.id}
                  label={expense.title}
                  detail={[formatDateOnly(expense.date), expense.merchant]
                    .filter(Boolean)
                    .join(" · ")}
                  amount={expense.amount}
                />
              ))}
              {statement.carriedInAmount > 0 && (
                <Line
                  label="Carried from the last bill"
                  detail="Left after the minimum payment"
                  amount={statement.carriedInAmount}
                />
              )}
              {statement.unregisteredAmount > 0 && (
                <Line
                  label="Unregistered expenses"
                  detail="On the bill, not added as expenses"
                  amount={statement.unregisteredAmount}
                />
              )}
              {statement.excessAmount > 0 && (
                <li className={styles.note}>
                  Your entries come to {formatPaise(statement.excessAmount)} more than the bill.
                </li>
              )}
            </ul>
          ),
        }))}
      />
    </section>
  );
};

export default StatementSpend;
