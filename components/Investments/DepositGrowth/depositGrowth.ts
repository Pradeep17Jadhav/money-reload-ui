import dayjs from "dayjs";
import {
  addWorth,
  investmentWorthOn,
} from "@/components/Investments/InvestmentHistory/worthOverTime";
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";
import type { Investment } from "@/types/FinanceTypes";

/** About as many points as a phone can show. */
const MAX_POINTS = 60;

export type DepositGrowth = {
  dates: string[];
  invested: number[];
  /** Up to today. */
  soFar: (number | null)[];
  /** From today to the last maturity. */
  ahead: (number | null)[];
};

/**
 * The deposits together, month by month from the first start to the last maturity. One that has
 * matured stays at what it paid out. `null` when none of them has an end.
 */
export const depositGrowth = (
  deposits: Investment[],
  today = dayjs().format("YYYY-MM-DD"),
): DepositGrowth | null => {
  const ends = deposits.flatMap((deposit) => projectInvestment(deposit)?.maturityDate ?? []).sort();
  const last = ends.at(-1);
  const first = deposits.map(({ startDate }) => startDate).sort()[0];
  if (last === undefined || first === undefined) return null;

  const months = dayjs(last).diff(first, "month");
  const step = Math.max(1, Math.ceil(months / MAX_POINTS));
  const marks = new Set([last]);
  for (let month = 0; month <= months; month += step) {
    marks.add(dayjs(first).add(month, "month").format("YYYY-MM-DD"));
  }
  // A new deposit is a step up on its day, not a slope from the month before.
  for (const { startDate } of deposits) {
    marks.add(startDate);
    if (startDate > first) marks.add(dayjs(startDate).subtract(1, "day").format("YYYY-MM-DD"));
  }
  if (today > first && today < last) marks.add(today);

  const dates = [...marks].sort();
  const worth = dates.map((date) =>
    addWorth(deposits.map((deposit) => investmentWorthOn(deposit, date, today))),
  );
  return {
    dates,
    invested: worth.map(({ invested }) => invested),
    soFar: worth.map(({ value }, index) => (dates[index] <= today ? value : null)),
    ahead: worth.map(({ value }, index) => (dates[index] >= today ? value : null)),
  };
};
