/**
 * Revolving debt: how long a credit card balance takes to clear at a fixed monthly payment.
 *
 * Card issuers charge interest monthly on the outstanding balance at APR / 12. No new
 * spending is assumed.
 */

export type CardPayoffInput = {
  balance: number;
  /** Annual percentage rate. Indian cards are commonly 36–48%. */
  apr: number;
  monthlyPayment: number;
};

export type CardPayoffRow = {
  /** 1-based month, or the year when the schedule is summarised yearly. */
  period: number;
  paid: number;
  interest: number;
  balance: number;
};

export type CardPayoffResult =
  | {
      ok: true;
      months: number;
      totalInterest: number;
      totalPaid: number;
      /** One row per year. */
      yearly: CardPayoffRow[];
    }
  | { ok: false; reason: "invalid_input" | "payment_too_low"; minimumPayment: number };

/** Payments longer than this are treated as never clearing the balance. */
export const MAX_PAYOFF_MONTHS = 600;

export const creditCardPayoff = ({
  balance,
  apr,
  monthlyPayment,
}: CardPayoffInput): CardPayoffResult => {
  const monthlyRate = apr / 12 / 100;
  const firstInterest = balance * monthlyRate;
  if (!(balance > 0) || !(monthlyPayment > 0) || !(apr >= 0)) {
    return { ok: false, reason: "invalid_input", minimumPayment: Math.ceil(firstInterest) + 1 };
  }
  if (monthlyPayment <= firstInterest) {
    return { ok: false, reason: "payment_too_low", minimumPayment: Math.ceil(firstInterest) + 1 };
  }

  let remaining = balance;
  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const yearly: CardPayoffRow[] = [];
  let yearPaid = 0;
  let yearInterest = 0;

  while (remaining > 0.005 && months < MAX_PAYOFF_MONTHS) {
    months += 1;
    const interest = remaining * monthlyRate;
    const due = remaining + interest;
    const payment = Math.min(monthlyPayment, due);
    remaining = due - payment;
    totalInterest += interest;
    totalPaid += payment;
    yearPaid += payment;
    yearInterest += interest;
    if (months % 12 === 0 || remaining <= 0.005) {
      yearly.push({
        period: Math.ceil(months / 12),
        paid: Math.round(yearPaid),
        interest: Math.round(yearInterest),
        balance: Math.round(Math.max(0, remaining)),
      });
      yearPaid = 0;
      yearInterest = 0;
    }
  }

  if (remaining > 0.005) {
    return { ok: false, reason: "payment_too_low", minimumPayment: Math.ceil(firstInterest) + 1 };
  }

  return {
    ok: true,
    months,
    totalInterest: Math.round(totalInterest),
    totalPaid: Math.round(totalPaid),
    yearly,
  };
};
