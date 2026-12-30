"use client";

import { useMemo } from "react";
import dayjs from "dayjs";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getInvestmentsOverview } from "@/services/finance/records";
import type {
  AuthedRequest,
  InvestmentsOverview,
} from "@/services/finance/records";
import { labelForEnumValue } from "@/constants/investments";
import { todayAsMonth } from "@/helpers/dates";
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";
import type { InvestmentTotals } from "@/components/Investments/InvestmentsConfig";
import { InvestmentType } from "@/types/FinanceTypes";
import type { Investment } from "@/types/FinanceTypes";

/** A kind of investment that is kept on its own page, at today's value. */
export type OwnPageAsset = {
  id: "gold" | "providentFund";
  label: string;
  invested: number;
  value: number;
  /** Items of gold. The provident fund is one account. */
  count: number;
};

/** One kind of investment as a whole, wherever it is kept. */
export type InvestmentKind = {
  /** `stocks`, `funds`, `gold`, `providentFund`, or `type:` and the type of a listed holding. */
  id: string;
  label: string;
  invested: number;
  value: number;
  count: number;
  /** What goes in this month. */
  monthly: number;
};

/** The id of a type in the list, apart from the page that may hold the same kind. */
export const listedKindId = (type: InvestmentType) => `type:${type}`;

export const sumOfKinds = (kinds: InvestmentKind[]) =>
  kinds.reduce(
    (sum, kind) => ({
      invested: sum.invested + kind.invested,
      value: sum.value + kind.value,
      count: sum.count + kind.count,
      monthly: sum.monthly + kind.monthly,
    }),
    { invested: 0, value: 0, count: 0, monthly: 0 },
  );

/** One kind's totals, and the same totals across every kind. */
export type InvestmentOverview = {
  totals: InvestmentTotals;
  /** A total per kind, so choosing a tab costs nothing extra to switch to. */
  byType: Map<InvestmentType, InvestmentTotals>;
  typesPresent: InvestmentType[];
  /** Every kind that has something in it, the largest first. */
  kinds: InvestmentKind[];
  /** The holdings of the list, for what is worked out over time. */
  holdings: Investment[];
  /** Every holding together: this list, stocks, funds, PF and gold. */
  everything: { invested: number; value: number; count: number };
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

/** The page of its own that holds the same kind of thing as a listed type. */
const PAGE_OF_TYPE: Partial<Record<InvestmentType, string>> = {
  [InvestmentType.STOCKS]: "stocks",
  [InvestmentType.MUTUAL_FUND]: "funds",
  [InvestmentType.GOLD]: "gold",
};

/**
 * Every kind with something in it. What has no live price counts at what it cost, so that it does
 * not read as a loss.
 */
const kindsOf = (
  byType: Map<InvestmentType, InvestmentTotals>,
  monthlyByType: Map<InvestmentType, number>,
  data: InvestmentsOverview | null | undefined,
  assets: OwnPageAsset[],
): InvestmentKind[] => {
  const pf = data?.providentFund?.monthly;
  const pfMonthly = pf ? pf.employee + pf.voluntary + pf.employer : 0;
  const pages: InvestmentKind[] = [
    ...(
      [
        ["stocks", "Stocks", data?.stocks.summary],
        ["funds", "Mutual funds", data?.funds.summary],
      ] as const
    ).flatMap(([id, label, summary]) =>
      summary && summary.holdingsCount > 0
        ? [
            {
              id,
              label,
              invested: summary.invested,
              value: summary.currentValue + summary.invested - summary.pricedInvested,
              count: summary.holdingsCount,
              monthly: 0,
            },
          ]
        : [],
    ),
    ...assets.map(({ id, label, invested, value, count }) => ({
      id,
      label,
      invested,
      value,
      count,
      monthly: id === "providentFund" ? pfMonthly : 0,
    })),
  ];
  // The first month of a job: money goes in, and the account holds nothing yet.
  if (pfMonthly > 0 && !pages.some(({ id }) => id === "providentFund")) {
    pages.push({
      id: "providentFund",
      label: "Provident fund",
      invested: 0,
      value: 0,
      count: 0,
      monthly: pfMonthly,
    });
  }

  const listed = [...byType].map(([type, totals]) => ({
    id: listedKindId(type),
    label: pages.some(({ id }) => id === PAGE_OF_TYPE[type])
      ? `${labelForEnumValue(type)}, added by hand`
      : labelForEnumValue(type),
    invested: totals.totalInvested,
    value: totals.totalCurrentValue,
    count: totals.recordCount + totals.unresolved,
    monthly: monthlyByType.get(type) ?? 0,
  }));

  return [...pages, ...listed].sort((a, b) => b.value - a.value);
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
    const monthlyByType = new Map<InvestmentType, number>();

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
        monthlyByType.set(
          investment.type,
          (monthlyByType.get(investment.type) ?? 0) + investment.monthlyAmount,
        );
      }
    }

    const market = data ? { stocks: data.stocks, funds: data.funds } : undefined;

    const assets = assetsOf(data);
    const kinds = kindsOf(byType, monthlyByType, data, assets);
    const { monthly: monthlyContribution, ...everything } = sumOfKinds(kinds);

    return {
      kinds,
      holdings,
      everything,
      byType,
      typesPresent: [...typesPresent].sort(),
      monthlyContribution,
      assets,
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