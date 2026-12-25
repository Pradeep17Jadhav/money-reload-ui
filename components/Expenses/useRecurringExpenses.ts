"use client";

import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import { useAuth } from "@/contexts/authContext";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import { createExpense, listExpenses } from "@/services/finance/records";
import { RecurrenceFrequency } from "@/types/FinanceTypes";
import type { Expense } from "@/types/FinanceTypes";

type Props = {
  /** The selected month as `YYYY-MM`. */
  month: string;
  /** True while the month's own list is still loading, so writes wait for a clean read. */
  isListLoading: boolean;
  listError: string | null;
  onSeeded: () => void;
};

/**
 * How far back to look for a recurring expense that should recur in the selected month.
 *
 * A monthly expense repeats from last month; a quarterly one from three months ago, and a yearly
 * one from the same month a year earlier. Daily and weekly entries have no faithful single row in
 * a month view, so one representative entry is carried forward for them.
 */
const LOOKBACK_MONTHS: Record<RecurrenceFrequency, number> = {
  [RecurrenceFrequency.DAILY]: 1,
  [RecurrenceFrequency.WEEKLY]: 1,
  [RecurrenceFrequency.BIWEEKLY]: 1,
  [RecurrenceFrequency.MONTHLY]: 1,
  [RecurrenceFrequency.BIMONTHLY]: 2,
  [RecurrenceFrequency.QUARTERLY]: 3,
  [RecurrenceFrequency.HALF_YEARLY]: 6,
  [RecurrenceFrequency.YEARLY]: 12,
};

const lookbackMonth = (month: string, months: number): string =>
  dayjs(`${month}-01`).subtract(months, "month").format("YYYY-MM");

const monthBounds = (month: string): { from: string; to: string } => {
  const [year, number] = month.split("-");
  const lastDay = new Date(Number(year), Number(number), 0).getDate();

  return {
    from: `${month}-01`,
    to: `${month}-${String(lastDay).padStart(2, "0")}`,
  };
};

/** Enough of a recurring expense to recognise its counterpart in another month. */
const seriesKey = (expense: Expense): string =>
  [
    expense.title.trim(),
    expense.amount,
    expense.category,
    expense.paymentMode,
    expense.destination,
  ].join("|");

const pad = (value: number): string => String(value).padStart(2, "0");

/**
 * Carries recurring expenses into a month that does not already have them.
 *
 * The source is the stored expense of the month before (or three/twelve months before, by
 * frequency), never the row on screen, so a user who has already edited this month's entry is
 * never overwritten. A ref guard keyed by the source ids makes the operation idempotent.
 */
export const useRecurringExpenses = ({
  month,
  isListLoading,
  listError,
  onSeeded,
}: Props): { isSeeding: boolean } => {
  const { authorisedRequest } = useAuth();
  const attempted = useRef<Set<string>>(new Set());
  const inFlight = useRef(false);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    if (isListLoading || inFlight.current || listError !== null) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      try {
        const { from, to } = monthBounds(month);
        const distances = [...new Set(Object.values(LOOKBACK_MONTHS))];
        const sourcesByDistance = new Map<number, Expense[]>();

        const [current, ...lookbacks] = await Promise.all([
          listExpenses(authorisedRequest, { from, to, limit: MAX_PAGE_LIMIT }),
          ...distances.map((distance) => {
            const bounds = monthBounds(lookbackMonth(month, distance));

            return listExpenses(authorisedRequest, {
              from: bounds.from,
              to: bounds.to,
              limit: MAX_PAGE_LIMIT,
            });
          }),
        ]);

        if (cancelled) {
          return;
        }

        distances.forEach((distance, index) => {
          sourcesByDistance.set(distance, lookbacks[index]?.items ?? []);
        });

        const present = new Set(current.items.map(seriesKey));
        const missing: {
          key: string;
          payload: Record<string, unknown>;
        }[] = [];

        for (const [distance, sources] of sourcesByDistance) {
          for (const source of sources) {
            if (
              !source.isRecurring ||
              source.recurrenceFrequency === null ||
              LOOKBACK_MONTHS[source.recurrenceFrequency] !== distance ||
              // Linked instalments and bill payments have their own sources of truth.
              typeof source.loanId === "string" ||
              source.amount === null ||
              source.category === null
            ) {
              continue;
            }

            if (present.has(seriesKey(source))) {
              continue;
            }

            const day = Number(source.date.slice(8, 10));
            const lastDay = new Date(
              Number(month.slice(0, 4)),
              Number(month.slice(5, 7)),
              0
            ).getDate();
            const safeDay = Number.isInteger(day) && day >= 1 ? Math.min(day, lastDay) : 1;

            missing.push({
              key: seriesKey(source),
              payload: {
                title: source.title,
                amount: source.amount,
                date: `${month}-${pad(safeDay)}`,
                category: source.category,
                paymentMode: source.paymentMode,
                // The API requires a bank- or card-funded expense to name its account; a copy
                // without them was rejected, so the next month's entry was never created.
                ...(source.bankId ? { bankId: source.bankId } : {}),
                ...(source.cardId ? { cardId: source.cardId } : {}),
                ...(source.upiApp ? { upiApp: source.upiApp } : {}),
                destination: source.destination,
                ...(source.merchant ? { merchant: source.merchant } : {}),
                ...(source.reason ? { reason: source.reason } : {}),
                ...(source.reference ? { reference: source.reference } : {}),
                isEssential: source.isEssential,
                isRecurring: true,
                recurrenceFrequency: source.recurrenceFrequency,
                ...(source.notes ? { notes: source.notes } : {}),
              },
            });
          }
        }

        // Two source months could carry the same series; only one copy is needed.
        const unique = new Map(missing.map((entry) => [entry.key, entry]));
        const key = `${month}|${[...unique.keys()].sort().join(",")}`;

        if (unique.size === 0 || attempted.current.has(key)) {
          return;
        }

        attempted.current.add(key);
        inFlight.current = true;
        setIsSeeding(true);

        try {
          await Promise.all(
            [...unique.values()].map(({ payload }) =>
              createExpense(authorisedRequest, payload)
            )
          );
          onSeeded();
        } finally {
          inFlight.current = false;
          if (!cancelled) {
            setIsSeeding(false);
          }
        }
      } catch {
        // A failed read or a partial write must not be retried on every render.
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, isListLoading, listError, month, onSeeded]);

  return { isSeeding };
};
