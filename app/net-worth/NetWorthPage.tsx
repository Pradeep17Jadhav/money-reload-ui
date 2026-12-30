"use client";

import { useState } from "react";
import Link from "next/link";
import { BarList } from "uireload/components/bar-list";
import { LineChart } from "uireload/components/line-chart";
import ScalesIcon from "uireload/icons/ScalesOutlined";
import AddButton from "@/components/Common/AddButton/AddButton";
import EntryList from "@/components/Common/EntryList/EntryList";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import NetWorthItemDialog from "@/components/NetWorth/NetWorthItemDialog";
import { useNetWorth } from "@/components/NetWorth/useNetWorth";
import type { NetWorthPart } from "@/components/NetWorth/useNetWorth";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { NET_WORTH_KIND_LABELS } from "@/constants/netWorth";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatMonthOnly } from "@/helpers/dates";
import { formatPaise, formatPaiseCompact } from "@/helpers/money";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import { deleteNetWorthItem } from "@/services/finance/netWorth";
import type { NetWorthItem } from "@/types/NetWorthTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "@/components/NetWorth/NetWorth.module.css";

type SideProps = { title: string; total: number; parts: NetWorthPart[]; empty: string; testId: string };

/** Everything owned, or everything owed. A line that has a page of its own links to it. */
const Side = ({ title, total, parts, empty, testId }: SideProps) => (
  <section className={shared.panel} data-testid={testId}>
    <PanelHead title={title} hint={formatPaise(total)} />
    {parts.length === 0 ? (
      <p className={shared.muted}>{empty}</p>
    ) : (
      <BarList
        label={title}
        items={parts.map(({ id, label, value, href }) => ({
          id,
          label: href ? (
            <Link href={href} className={styles.link}>
              {label}
            </Link>
          ) : (
            label
          ),
          value,
        }))}
        formatValue={(value) => formatPaise(value)}
        showShare
        size="sm"
      />
    )}
  </section>
);

/** `/net-worth`: what is owned less what is owed, and how it moved from month to month. */
const NetWorthPage = () => {
  const { authorisedRequest } = useAuth();
  const worth = useNetWorth();
  const { assets, debts, totalAssets, totalDebts, net, items, history, previous } = worth;
  const [dialog, setDialog] = useState<{ item: NetWorthItem | null } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const deletion = usePendingDelete<NetWorthItem>(async (item) => {
    setActionError(null);
    try {
      await deleteNetWorthItem(authorisedRequest, item.id);
      worth.refetch();
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
    }
  });

  const addItem = () => setDialog({ item: null });
  const problem = actionError ?? worth.error;
  const change = previous ? net - previous.net : null;
  const isEmpty = assets.length === 0 && debts.length === 0 && items.length === 0;

  return (
    <WorkspacePage
      title="Net Worth"
      subtitle="What you own less what you owe, from everything you track here."
      actions={<AddButton onClick={addItem}>Add item</AddButton>}
    >
      <div className={shared.stack}>
        {problem && <ErrorBanner>{problem}</ErrorBanner>}
        {worth.isLoading ? (
          <LoadingState label="Adding up what you own and owe" />
        ) : isEmpty ? (
          !problem && (
            <EmptyState
              icon={<ScalesIcon size="1.5rem" />}
              title="Nothing to add up yet"
              message="Your investments, loans and card bills are counted by themselves. Add your bank balance, home or anything else you own or owe."
              action={<AddButton onClick={addItem}>Add item</AddButton>}
              testId="net-worth-empty"
            />
          )
        ) : (
          <>
            <HeroPanel
              testId="net-worth-hero"
              label="Net worth"
              value={formatPaise(net)}
              caption={
                change !== null && previous ? (
                  <span data-tone={change > 0 ? "up" : change < 0 ? "down" : undefined}>
                    {change === 0
                      ? "The same as in"
                      : `${change > 0 ? "Up" : "Down"} ${formatPaise(Math.abs(change))} since`}{" "}
                    {formatMonthOnly(previous.month)}
                  </span>
                ) : (
                  "Today"
                )
              }
              items={[
                { label: "You own", value: formatPaise(totalAssets) },
                { label: "You owe", value: formatPaise(totalDebts) },
              ]}
            />
            {worth.unreadLoans > 0 && (
              <p className={shared.muted} role="note">
                {worth.unreadLoans === 1 ? "One loan" : `${worth.unreadLoans} loans`} could not be
                read, so what you owe is higher than shown. This month is not saved until it can.
              </p>
            )}
            <div className={shared.grid2}>
              <Side
                testId="net-worth-assets"
                title="What you own"
                total={totalAssets}
                parts={assets}
                empty="Nothing yet."
              />
              <Side
                testId="net-worth-debts"
                title="What you owe"
                total={totalDebts}
                parts={debts}
                empty="You owe nothing that is tracked here."
              />
            </div>
            <section className={shared.panel} data-testid="net-worth-history">
              <PanelHead title="Month by month" />
              {history.length > 1 ? (
                <LineChart
                  label="Net worth by month"
                  labels={history.map(({ month }) => formatMonthOnly(month))}
                  series={[
                    {
                      id: "net",
                      label: "Net worth",
                      color: "var(--chart-1)",
                      values: history.map((point) => point.net),
                    },
                    {
                      id: "debts",
                      label: "Owed",
                      color: "var(--chart-2)",
                      values: history.map((point) => point.debts),
                    },
                  ]}
                  formatValue={(value, place) =>
                    place === "axis" ? formatPaiseCompact(value) : formatPaise(value)
                  }
                />
              ) : (
                <p className={shared.muted}>
                  Each month you open this page or your overview, that month&apos;s figure is kept.
                  The chart starts with the second month.
                </p>
              )}
            </section>
            <section className={shared.panel}>
              <PanelHead title="Added by you" />
              {items.length === 0 ? (
                <p className={shared.muted}>
                  Add your bank balance, home, vehicle, or money lent and borrowed.
                </p>
              ) : (
                <EntryList
                  testId="net-worth-items"
                  entries={items.map((item) => ({
                    id: item.id,
                    title: item.name,
                    detail: `${NET_WORTH_KIND_LABELS[item.kind]}, as of ${formatDateOnly(item.asOf)}${item.notes ? ` · ${item.notes}` : ""}`,
                    value: `${item.isDebt ? "- " : ""}${formatPaise(item.value)}`,
                    name: item.name,
                    onEdit: () => setDialog({ item }),
                    onDelete: () => deletion.ask(item),
                  }))}
                />
              )}
              <p className={shared.muted}>
                These keep the value you last gave them. Loans count what is left after this
                month&apos;s instalment, and the pension part of your PF is not counted.
              </p>
            </section>
          </>
        )}
      </div>

      {dialog && (
        <NetWorthItemDialog
          item={dialog.item}
          onClose={() => setDialog(null)}
          onSaved={(record) => {
            worth.setData(record);
            setDialog(null);
          }}
        />
      )}
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete item"
        message={`${deletion.pending?.name ?? "This item"} will no longer count in your net worth. Earlier months stay as they are.`}
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => void deletion.confirm()}
      />
    </WorkspacePage>
  );
};

const NetWorthRoutePage = () => (
  <RequireAuth>
    <NetWorthPage />
  </RequireAuth>
);

export default NetWorthRoutePage;
