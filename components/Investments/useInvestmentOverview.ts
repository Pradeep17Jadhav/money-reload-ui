"use client";

import { useMemo } from "react";
import dayjs from "dayjs";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getInvestmentsOverview } from "@/services/finance/records";
import type {
  AuthedRequest,
  InvestmentsOverview,
} from "@/services/finance/records";
import { todayAsMonth } from "@/helpers/dates";
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";
import type { InvestmentTotals } from "@/components/Investments/InvestmentsConfig";
import type { Investment, InvestmentType } from "@/types/FinanceTypes";

/** A kind of investment that is kept on its own page, at today's value. */
export type OwnPageAsset = {
  id: "gold" | "providentFund";
  label: string;
  invested: number;
  value: number;
  /** Items of gold. The provident fund is one account. */
  count: number;
};

/** One kind's totals, and the same totals across every kind. */
export type InvestmentOverview = {
  totals: InvestmentTotals;
  /** A total per kind, so choosing a tab costs nothing extra to switch to. */
  byType: Map<InvestmentType, InvestmentTotals>;
  typesPresent: InvestmentType[];
  /** Base monthly contributions that fall in the current month, with both shares of the PF. */
  monthlyContribution: number;
  /** Gold and the provident fund, each when there is some. They have pages of their own. */
  assets: OwnPageAsset[];
  /** The stock and fund summaries, from the same response. `undefined` until it arrives. */
  market: Pick<InvestmentsOverview, "stocks" | "funds"> | undefined;
  isLoading: boolean;
  /** Set when the overview request failed and nothing is cached to show. */
  error: unknown;
};

const EMPTY_TOTALS: InvestmentTotals = {
  totalInvested: 0,
  totalCurrentValue: 0,
  totalProfit: 0,
  unresolved: 0,
  recordCount: 0,
  typesPresent: [],
  isLoading: false,
};

const NO_HOLDINGS: Investment[] = [];

/** Gold without a rate yet counts at what it cost, as an unpriced share does. */
const assetsOf = (data: InvestmentsOverview | null | undefined): OwnPageAsset[] => {
  const gold = data?.gold?.summary;
  const fund = data?.providentFund?.summary;
  return [
    ...(fund && fund.total > 0
      ? [
          {
            id: "providentFund" as const,
            label: "Provident fund",
            invested: fund.invested,
            value: fund.total,
            count: 1,
          },
        ]
      : []),
    ...(gold && gold.items > 0
      ? [
          {
            id: "gold" as const,
            label: "Gold",
            invested: gold.cost,
            value: gold.worth ?? gold.cost,
            count: gold.items,
          },
        ]
      : []),
  ];
};

const loadOverview = (request: AuthedRequest) => getInvestmentsOverview(request);

/**
 * Every holding, totalled once, from the single `/investments/overview` response.
 *
 * **There is no server total for this route, and that is deliberate rather than a gap.** Each
 * figure — a deposit's value, a SIP's, a holding's profit — is arithmetic over the stored
 * inputs, so an aggregate on the server could only have summed the amounts and missed the
 * returns entirely.
 *
 * Read once and totalled **per kind as well as overall**. Splitting by kind here rather than
 * re-reading on every tab is what keeps the tab bar from needing a request of its own, and —
 * more importantly — what breaks what would otherwise be a cycle: the tab list is built from
 * what the user holds, and the table is narrowed to whichever kind is on screen, so each would
 * otherwise have to wait on the other.
 *
 * The server caps the list at its page ceiling and says how many holdings exist in `total`, so
 * a shortfall is visible rather than inferred. The count sits beside the total.
 */
export const useInvestmentOverview = (
  reloadToken = 0
): InvestmentOverview => {
  const { data, isLoading, error } = useCachedRequest(
    // Named again when gold and the provident fund joined, so that no older copy is shown.
    "investments.overview.v2",
    loadOverview,
    reloadToken
  );
  const holdings = data?.investments ?? NO_HOLDINGS;

  return useMemo(() => {
    const typesPresent: InvestmentType[] = [];
    const byType = new Map<InvestmentType, InvestmentTotals>();
    let totalInvested = 0;
    let totalCurrentValue = 0;
    let unresolved = 0;

    for (const investment of holdings) {
      const projection = projectInvestment(investment);

      if (!byType.has(investment.type)) {
        byType.set(investment.type, { ...EMPTY_TOTALS, typesPresent: [] });
        typesPresent.push(investment.type);
      }

      const bucket = byType.get(investment.type) as InvestmentTotals;

      if (!projection) {
        /*
         * Counted rather than skipped silently. A holding with no amount is not worth
         * nothing, so adding zero would report a total that is short without saying why.
         */
        unresolved += 1;
        bucket.unresolved += 1;

        continue;
      }

      totalInvested += projection.invested;
      totalCurrentValue += projection.currentValue;

      bucket.totalInvested += projection.invested;
      bucket.totalCurrentValue += projection.currentValue;
      bucket.recordCount += 1;
    }

    for (const bucket of byType.values()) {
      bucket.totalProfit = bucket.totalCurrentValue - bucket.totalInvested;
    }

    /*
     * What goes in this month: the base monthly amount of every recurring holding that has
     * started and has not matured. A SIP's step-up is a scheduled increase, but the stored
     * `monthlyAmount` is the figure the user owns, so that is what is counted here.
     */
    const currentMonth = dayjs(`${todayAsMonth()}-01`);
    let monthlyContribution = 0;

    for (const investment of holdings) {
      if (
        investment.monthlyAmount === null ||
        investment.monthlyAmount <= 0 ||
        dayjs(investment.startDate).isAfter(currentMonth, "month")
      ) {
        continue;
      }

      const projection = projectInvestment(investment);

      if (projection && !projection.isMatured) {
        monthlyContribution += investment.monthlyAmount;
      }
    }

    const pf = data?.providentFund?.monthly;
    if (pf) monthlyContribution += pf.employee + pf.voluntary + pf.employer;

    const market = data ? { stocks: data.stocks, funds: data.funds } : undefined;

    return {
      byType,
      typesPresent: [...typesPresent].sort(),
      monthlyContribution,
      assets: assetsOf(data),
      isLoading,
      error: error ?? null,
      market,
      totals: {
        totalInvested,
        totalCurrentValue,
        totalProfit: totalCurrentValue - totalInvested,
        unresolved,
        recordCount: holdings.length,
        typesPresent: [...typesPresent].sort(),
        isLoading: false,
      },
    };
  }, [holdings, isLoading, data, error]);
};