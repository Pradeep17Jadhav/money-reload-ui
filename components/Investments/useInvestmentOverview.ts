"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useAuth } from "@/contexts/authContext";
import { listInvestments } from "@/services/finance/records";
import { todayAsMonth } from "@/helpers/dates";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";
import type { InvestmentTotals } from "@/components/Investments/InvestmentsConfig";
import type { Investment, InvestmentType } from "@/types/FinanceTypes";

/** One kind's totals, and the same totals across every kind. */
export type InvestmentOverview = {
  totals: InvestmentTotals;
  /** A total per kind, so choosing a tab costs nothing extra to switch to. */
  byType: Map<InvestmentType, InvestmentTotals>;
  typesPresent: InvestmentType[];
  /** Base monthly contributions that fall in the current month. */
  monthlyContribution: number;
  isLoading: boolean;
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

/**
 * Every holding, totalled once.
 *
 * **There is no server total for this route, and that is deliberate rather than a gap.** Each
 * figure — a deposit's value, a SIP's, a holding's profit — is arithmetic over the stored
 * inputs, so an aggregate on the server could only have summed the amounts and missed the
 * returns entirely.
 *
 * Read once, unfiltered, and totalled **per kind as well as overall**. Splitting by kind here
 * rather than re-reading on every tab is what keeps the tab bar from needing a request of its
 * own, and — more importantly — what breaks what would otherwise be a cycle: the tab list is
 * built from what the user holds, and the table is narrowed to whichever kind is on screen, so
 * each would otherwise have to wait on the other.
 *
 * Capped at {@link MAX_PAGE_LIMIT} holdings, the same ceiling the API enforces. The count sits
 * beside the total, so a shortfall is visible rather than inferred.
 */
export const useInvestmentOverview = (
  reloadToken = 0
): InvestmentOverview => {
  const { authorisedRequest } = useAuth();
  const [holdings, setHoldings] = useState<Investment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setIsLoading(true);

      try {
        const { items } = await listInvestments(authorisedRequest, {
          limit: MAX_PAGE_LIMIT,
        });

        if (!cancelled) {
          setHoldings(items);
        }
      } catch {
        if (!cancelled) {
          setHoldings([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, reloadToken]);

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

    return {
      byType,
      typesPresent: [...typesPresent].sort(),
      monthlyContribution,
      isLoading,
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
  }, [holdings, isLoading]);
};