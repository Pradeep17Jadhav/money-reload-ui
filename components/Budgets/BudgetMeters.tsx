"use client";

import { Meter } from "uireload/components/meter";
import { spendingLabel } from "@/components/Overview/overviewHelpers";
import { formatPaise } from "@/helpers/money";
import type { BudgetRow } from "@/sdk/finance/budget";

/** The part of a limit from which it is called close. */
const CLOSE = 0.85;

type MeterProps = Omit<BudgetRow, "category"> & { label: string; size?: "sm" | "md" };

/** Spending against one limit. Past it the bar is full and red, and the caption says by how much. */
export const BudgetMeter = ({ label, limit, spent, left, size = "sm" }: MeterProps) => (
  <Meter
    label={label}
    value={Math.min(spent, limit)}
    max={limit}
    size={size}
    tone={left < 0 ? "danger" : spent >= limit * CLOSE ? "warning" : "primary"}
    formatValue={() => `${formatPaise(spent)} of ${formatPaise(limit)}`}
    caption={left < 0 ? `${formatPaise(-left)} over` : `${formatPaise(left)} left`}
  />
);

/** One meter for each limited category. */
export const BudgetMeters = ({ rows }: { rows: BudgetRow[] }) =>
  rows.map(({ category, ...row }) => (
    <BudgetMeter key={category} label={spendingLabel(category)} {...row} />
  ));
