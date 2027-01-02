"use client";

import { useState } from "react";
import dayjs from "dayjs";
import { ActionButton } from "@/components/Elements";
import { formatPaise, formatPercent } from "@/helpers/money";
import type { LoanChangeSummary } from "@/components/Loans/helpers/loanInsights";
import type { Loan } from "@/types/FinanceTypes";

import styles from "./LoanInsights.module.css";

type Props = {
  loan: Loan;
  /** The loan's changes, or `null` when there is no saved calculation to read them from. */
  summary: LoanChangeSummary | null;
  /** True when the loan was imported from a saved calculation, whether or not that could be read. */
  isImported: boolean;
  /** False when there is no schedule to print: the PDF button is then left out. */
  canDownload: boolean;
  onOpenCalculator: (loan: Loan) => void;
  /** Saves the loan's amortisation as a PDF. Rejects when the file cannot be made. */
  onDownloadPdf: (loan: Loan) => Promise<void>;
};

/** `YYYY-MM` written as "Mar 2026". */
const monthLabel = (month: string) => dayjs(`${month}-01`).format("MMM YYYY");

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** What a loan's interest did against its original terms, in one line. */
const interestLine = (interestSaved: number): string => {
  if (interestSaved > 0) {
    return `Saves ${formatPaise(interestSaved)} of interest`;
  }
  if (interestSaved < 0) {
    return `Costs ${formatPaise(-interestSaved)} more interest`;
  }
  return "No effect on the interest";
};

/**
 * One loan's changes from its original terms, with the way into its calculator.
 *
 * A loan with no change gets a short line saying so, not an empty box: "nothing changed" is an
 * answer, and the card should read as finished rather than as missing something.
 */
const LoanChangeCard = ({
  loan,
  summary,
  isImported,
  canDownload,
  onOpenCalculator,
  onDownloadPdf,
}: Props) => {
  const headingId = `loan-changes-${loan.id}`;
  const [pdfState, setPdfState] = useState<"idle" | "busy" | "failed">("idle");

  const downloadPdf = async () => {
    setPdfState("busy");
    try {
      await onDownloadPdf(loan);
      setPdfState("idle");
    } catch {
      setPdfState("failed");
    }
  };

  let body: React.ReactNode;

  if (!isImported) {
    body = (
      <p className={styles.note}>
        Recorded by hand, so no rate, EMI or prepayment changes are tracked for it. Its figures are
        the ones on the record.
      </p>
    );
  } else if (summary === null) {
    body = (
      <p className={styles.note} role="status">
        The saved calculation behind this loan could not be read, so its changes are not shown.
      </p>
    );
  } else if (!summary.hasChanges) {
    body = (
      <p className={styles.note} data-testid="loan-no-changes">
        No changes. This loan runs on its original terms.
      </p>
    );
  } else {
    const { prepayments, tenure, lastInstalment } = summary;
    const endedEarlier = tenure.actualMonths < tenure.originalMonths;
    const endedLater = tenure.actualMonths > tenure.originalMonths;

    body = (
      <dl className={styles.facts}>
        {summary.rateChanges.length > 0 && (
          <div className={styles.fact}>
            <dt>Rate changes</dt>
            <dd>
              <ul className={styles.factList}>
                {summary.rateChanges.map((change) => (
                  <li key={change.month}>
                    {formatPercent(change.from)} → {formatPercent(change.to)} from{" "}
                    {monthLabel(change.month)}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}

        {summary.emiChanges.length > 0 && (
          <div className={styles.fact}>
            <dt>EMI changes</dt>
            <dd>
              <ul className={styles.factList}>
                {summary.emiChanges.map((change) => (
                  <li key={change.month}>
                    {formatPaise(change.from)} → {formatPaise(change.to)} from{" "}
                    {monthLabel(change.month)}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}

        {prepayments.count > 0 && (
          <div className={styles.fact}>
            <dt>Prepayments</dt>
            <dd>
              {plural(prepayments.count, "month")} with a prepayment ·{" "}
              {formatPaise(prepayments.total)} in total
            </dd>
          </div>
        )}

        {summary.disbursed > 0 && (
          <div className={styles.fact}>
            <dt>Extra disbursed</dt>
            <dd>{formatPaise(summary.disbursed)} advanced after the loan began</dd>
          </div>
        )}

        <div className={styles.fact}>
          <dt>Interest</dt>
          <dd>{interestLine(summary.interestSaved)}</dd>
        </div>

        <div className={styles.fact}>
          <dt>Tenure</dt>
          <dd>
            {lastInstalment.actual ? `Last instalment ${monthLabel(lastInstalment.actual)}` : "Last instalment not set"}
            {lastInstalment.original && (endedEarlier || endedLater)
              ? ` (was ${monthLabel(lastInstalment.original)})`
              : ""}
          </dd>
        </div>
      </dl>
    );
  }

  return (
    <article className={styles.card} data-testid={`loan-change-card-${loan.id}`} aria-labelledby={headingId}>
      <header className={styles.cardHead}>
        <div className={styles.cardTitles}>
          <h3 id={headingId} className={styles.cardTitle}>
            {loan.title}
          </h3>
          <p className={styles.muted}>{loan.lender}</p>
        </div>
        <div className={styles.cardActions}>
          {canDownload && (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={() => {
                void downloadPdf();
              }}
              disabled={pdfState === "busy"}
              loading={pdfState === "busy"}
              data-testid={`loan-pdf-${loan.id}`}
            >
              Amortisation PDF
            </ActionButton>
          )}
          {/* A loan without fixed instalments has no schedule to open. */}
          {!loan.isFlexible && (
            <ActionButton
              variant="outline"
              size="sm"
              onClick={() => onOpenCalculator(loan)}
              data-testid={`loan-open-calculator-${loan.id}`}
            >
              Open in calculator
            </ActionButton>
          )}
        </div>
      </header>
      {body}
      {pdfState === "failed" && (
        <p className={styles.note} role="alert" data-testid={`loan-pdf-error-${loan.id}`}>
          The PDF could not be made. Try again, or open the loan in the calculator.
        </p>
      )}
    </article>
  );
};

export default LoanChangeCard;
