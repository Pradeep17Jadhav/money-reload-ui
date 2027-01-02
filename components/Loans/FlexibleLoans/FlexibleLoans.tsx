"use client";

import { useCallback, useState } from "react";
import { ActionButton } from "@/components/Elements";
import LoanPaymentDialog from "@/components/Loans/LoanPaymentDialog/LoanPaymentDialog";
import { formatDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { listLoanPayments } from "@/services/finance/records";
import type { AuthedRequest } from "@/services/finance/records";
import type { Loan } from "@/types/FinanceTypes";

import styles from "./FlexibleLoans.module.css";

/** How many payments are shown before "Show all". */
const SHORT_LIST = 5;

type Props = {
  loans: Loan[];
  reloadToken: number;
  onPaid: () => void;
};

/** What has been paid on each loan without fixed instalments, and the way to record a payment. */
const FlexibleLoans = ({ loans, reloadToken, onPaid }: Props) => {
  const flexible = loans.filter((loan) => loan.isFlexible);
  const [paying, setPaying] = useState<Loan | null>(null);

  if (flexible.length === 0) return null;

  return (
    <section className={styles.section} aria-label="Loans without fixed instalments">
      {flexible.map((loan) => (
        <LoanCard
          key={loan.id}
          loan={loan}
          reloadToken={reloadToken}
          onPay={() => setPaying(loan)}
        />
      ))}
      {paying && (
        <LoanPaymentDialog
          loan={paying}
          onClose={() => setPaying(null)}
          onPaid={() => {
            setPaying(null);
            onPaid();
          }}
        />
      )}
    </section>
  );
};

const LoanCard = ({
  loan,
  reloadToken,
  onPay,
}: {
  loan: Loan;
  reloadToken: number;
  onPay: () => void;
}) => {
  const load = useCallback(
    (request: AuthedRequest) => listLoanPayments(request, loan.id),
    [loan.id],
  );
  const { data, error } = useCachedRequest(`loans.payments::${loan.id}`, load, reloadToken);
  const [isWhole, setIsWhole] = useState(false);
  const payments = data ?? [];

  return (
    <article className={styles.card} data-testid="flexible-loan">
      <header className={styles.head}>
        <div>
          <h3 className={styles.title}>{loan.title}</h3>
          <p className={styles.summary}>
            {formatPaise(loan.outstandingPrincipal ?? loan.principal ?? 0)} left ·{" "}
            {formatPaise(loan.principalPaid ?? 0)} of principal and{" "}
            {formatPaise(loan.interestPaid ?? 0)} of interest paid
          </p>
        </div>
        <ActionButton variant="outline" size="sm" onClick={onPay}>
          Record payment
        </ActionButton>
      </header>
      {error && <p className={styles.summary}>The payments could not be read.</p>}
      {payments.length > 0 && (
        <ul className={styles.list}>
          {(isWhole ? payments : payments.slice(0, SHORT_LIST)).map((payment) => (
            <li key={payment.id} className={styles.entry}>
              <span>{formatDateOnly(payment.date)}</span>
              <span>
                {formatPaise(payment.amount ?? 0)}
                {payment.interestAmount
                  ? `, ${formatPaise(payment.interestAmount)} interest`
                  : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
      {!isWhole && payments.length > SHORT_LIST && (
        <ActionButton variant="ghost" size="sm" onClick={() => setIsWhole(true)}>
          Show all {payments.length}
        </ActionButton>
      )}
    </article>
  );
};

export default FlexibleLoans;
