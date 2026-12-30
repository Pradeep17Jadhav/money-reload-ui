import type { ChartNumberPlace } from "uireload/components/line-chart";
import { shortMoney } from "@/components/Overview/overviewHelpers";
import { formatPaise } from "@/helpers/money";

/** Paise for a chart: "₹2.5L" beside its axis, and in full in the tooltip. */
export const formatChartPaise = (paise: number, place: ChartNumberPlace): string =>
  place === "axis" ? shortMoney(paise) : formatPaise(paise);
