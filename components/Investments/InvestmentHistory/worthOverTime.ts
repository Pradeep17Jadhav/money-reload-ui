import dayjs from "dayjs";
import {
  isFixedReturn,
  projectInvestment,
} from "@/components/Investments/helpers/investmentProjection";
import type { Investment } from "@/types/FinanceTypes";
import type { InvestmentHistory, ServerKind, WorthOnDay } from "@/types/HistoryTypes";

const NOTHING: WorthOnDay = { value: 0, invested: 0 };

const SERVER_KINDS: readonly string[] = [
  "stocks",
  "funds",
  "gold",
  "providentFund",
] satisfies ServerKind[];

const isServerKind = (id: string): id is ServerKind => SERVER_KINDS.includes(id);

/**
 * What a listed holding was worth on a day. One the user values by hand has only today's figure,
 * so it is drawn as a straight line from what was paid to that.
 */
export const investmentWorthOn = (
  investment: Investment,
  date: string,
  today = dayjs().format("YYYY-MM-DD"),
): WorthOnDay => {
  if (investment.startDate > date) return NOTHING;
  const projection = projectInvestment(investment, dayjs(date));
  if (!projection) return NOTHING;

  const { invested, currentValue } = projection;
  if (isFixedReturn(investment.type)) return { value: currentValue, invested };
  const held = dayjs(today).diff(investment.startDate, "day");
  const share = held <= 0 ? 1 : Math.min(1, dayjs(date).diff(investment.startDate, "day") / held);
  return { value: Math.round(invested + (currentValue - invested) * share), invested };
};

export const addWorth = (parts: WorthOnDay[]): WorthOnDay =>
  parts.reduce(
    (sum, { value, invested }) => ({
      value: sum.value + value,
      invested: sum.invested + invested,
    }),
    NOTHING,
  );

export type WorthPoint = WorthOnDay & {
  date: string;
  /** In the order of the kinds that were asked for. */
  byKind: WorthOnDay[];
};

/**
 * The chosen kinds on each day of the history. The days before there was anything are left out,
 * but for one, so that the line starts from zero.
 */
export const worthOverTime = (
  points: InvestmentHistory["points"],
  kindIds: string[],
  holdings: Investment[] = [],
): WorthPoint[] => {
  const today = points.at(-1)?.date;
  const listed = kindIds.map((id) =>
    isServerKind(id) ? [] : holdings.filter(({ type }) => id === `type:${type}`),
  );
  const all = points.map((point) => {
    const byKind = kindIds.map((id, index) =>
      isServerKind(id)
        ? point[id]
        : addWorth(listed[index].map((holding) => investmentWorthOn(holding, point.date, today))),
    );
    return { date: point.date, byKind, ...addWorth(byKind) };
  });
  const first = all.findIndex(({ value, invested }) => value > 0 || invested > 0);
  return first === -1 ? [] : all.slice(Math.max(0, first - 1));
};
