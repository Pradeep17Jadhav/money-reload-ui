"use client";

import { useEffect, useMemo } from "react";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";
import { useLoanTotals } from "@/components/Loans/useLoanTotals";
import { NET_WORTH_KIND_LABELS } from "@/constants/netWorth";
import { PATHS } from "@/constants/path";
import { useAuth } from "@/contexts/authContext";
import { todayAsMonth } from "@/helpers/dates";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { NO_FILTERS, useRecordSummary } from "@/hooks/Finance/useRecordSummary";
import { getNetWorth, saveNetWorthPoint } from "@/services/finance/netWorth";
import { getCardsSummary } from "@/services/finance/records";
import type { NetWorthItem, NetWorthRecord } from "@/types/NetWorthTypes";

/** One line of what is owned or owed. */
export type NetWorthPart = {
  id: string;
  label: string;
  /** Integer paise. */
  value: number;
  /** The page it is kept on. The user's own items have none. */
  href?: string;
};

/** The figures of the page settle as cached answers are replaced, so the last ones are saved. */
const SETTLE_MS = 1500;

const NO_RECORD: NetWorthRecord = { items: [], history: [] };

const sumOf = (parts: NetWorthPart[]) => parts.reduce((sum, { value }) => sum + value, 0);

/** The user's own items of one side, a line for each kind. */
const partsOfItems = (items: NetWorthItem[], isDebt: boolean): NetWorthPart[] => {
  const byKind = new Map<string, NetWorthPart>();
  for (const { kind, value } of items.filter((item) => item.isDebt === isDebt)) {
    const part = byKind.get(kind) ?? { id: kind, label: NET_WORTH_KIND_LABELS[kind], value: 0 };
    byKind.set(kind, { ...part, value: part.value + value });
  }
  return [...byKind.values()];
};

/**
 * What the user owns less what they owe.
 *
 * Investments, loans and card bills are read from their own pages, so nothing is entered twice.
 * Each time all of it could be read, the figures are kept as the current month's point, which is
 * what the history is drawn from.
 */
export const useNetWorth = () => {
  const { authorisedRequest } = useAuth();
  const record = useCachedRequest("netWorth", getNetWorth);
  const investments = useInvestmentOverview();
  const loans = useLoanTotals();
  const cards = useRecordSummary("cards.summary", getCardsSummary, NO_FILTERS);

  const { items, history } = record.data ?? NO_RECORD;
  const invested = investments.everything.value;
  const cardBills = cards.summary?.totalOutstanding ?? 0;

  const figures = useMemo(() => {
    const shown = (parts: NetWorthPart[]) =>
      parts.filter(({ value }) => value > 0).sort((a, b) => b.value - a.value);
    const assets = shown([
      { id: "investments", label: "Investments", value: invested, href: PATHS.INVESTMENTS },
      ...partsOfItems(items, false),
    ]);
    const debts = shown([
      { id: "loans", label: "Loans", value: loans.totalOwed, href: PATHS.LOANS },
      { id: "cards", label: "Credit card bills", value: cardBills, href: PATHS.CREDIT_CARDS },
      ...partsOfItems(items, true),
    ]);
    const totalAssets = sumOf(assets);
    const totalDebts = sumOf(debts);
    return { assets, debts, totalAssets, totalDebts, net: totalAssets - totalDebts };
  }, [cardBills, invested, items, loans.totalOwed]);

  const isLoading =
    record.isLoading || investments.isLoading || loans.isLoading || cards.isLoading;
  const error =
    record.error ?? (investments.error as string | null) ?? loans.error ?? cards.error;
  /** Something is missing from the figures, so they are shown but not kept. */
  const isPartial = Boolean(error) || loans.unresolved > 0;

  const month = todayAsMonth();
  const { totalAssets, totalDebts } = figures;
  const saved = history.find((point) => point.month === month);
  const isChanged =
    saved === undefined
      ? totalAssets > 0 || totalDebts > 0
      : saved.assets !== totalAssets || saved.debts !== totalDebts;
  const shouldSave = !isLoading && !isPartial && isChanged;
  const { setData } = record;

  useEffect(() => {
    if (!shouldSave) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      saveNetWorthPoint(authorisedRequest, { month, assets: totalAssets, debts: totalDebts })
        .then((next) => {
          if (!cancelled) setData(next);
        })
        // The page is complete without it, and the next visit tries again.
        .catch(() => undefined);
    }, SETTLE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [authorisedRequest, month, setData, shouldSave, totalAssets, totalDebts]);

  return {
    ...figures,
    items,
    history,
    /** The last point before this month, to compare with. */
    previous: history.filter((point) => point.month < month).at(-1) ?? null,
    unreadLoans: loans.unresolved,
    isLoading,
    error,
    refetch: record.refetch,
    setData,
  };
};
