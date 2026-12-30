"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BarList } from "uireload/components/bar-list";
import CoinIcon from "uireload/icons/CoinOutlined";
import AddButton from "@/components/Common/AddButton/AddButton";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import GoldCharts from "@/components/Gold/GoldCharts/GoldCharts";
import GoldDialog from "@/components/Gold/GoldDialog";
import GoldRateDialog from "@/components/Gold/GoldRateDialog";
import GoldRatePanel from "@/components/Gold/GoldRatePanel";
import PriceRefresh from "@/components/Prices/PriceRefresh/PriceRefresh";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { SignedMoney, SignedPercent, toneOf } from "@/components/Stocks/Figures";
import {
  CardGrid,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  RecordCard,
  StatusPill,
  WorkspacePage,
} from "@/components/Workspace";
import { GOLD_KIND_LABELS, GOLD_MARKING_OPTIONS, purityLabel } from "@/constants/gold";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatTimestamp } from "@/helpers/dates";
import { formatPaise, formatPercent } from "@/helpers/money";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { deleteGold, getGold, refreshGold } from "@/services/finance/gold";
import { GoldMarking } from "@/types/contracts/enums.generated";
import type { GoldHolding } from "@/types/GoldTypes";

import shared from "@/components/Stocks/Stocks.module.css";

const formatGrams = (grams: number) =>
  `${grams.toLocaleString("en-IN", { maximumFractionDigits: 4 })} g`;

const heroTone = (value: number | null) => {
  const tone = toneOf(value);
  return tone === "profit" ? "up" : tone === "loss" ? "down" : undefined;
};

const GoldCard = ({
  holding,
  onEdit,
  onDelete,
}: {
  holding: GoldHolding;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const { figures, marking, pieces } = holding;
  const mark = GOLD_MARKING_OPTIONS.find(({ value }) => value === marking);

  return (
    <RecordCard
      testId="gold-card"
      title={holding.name}
      subtitle={`${GOLD_KIND_LABELS[holding.kind]}, bought ${formatDateOnly(holding.purchaseDate)}`}
      trailing={
        <StatusPill tone={marking === GoldMarking.UNMARKED ? "warning" : "neutral"}>
          {purityLabel(holding.fineness).split(",")[0]}
        </StatusPill>
      }
      stats={[
        {
          label: "Worth now",
          value: figures.worth === null ? "-" : formatPaise(figures.worth),
          strong: true,
        },
        { label: "Paid", value: formatPaise(figures.cost) },
        {
          label: "Gain or loss",
          value: (
            <>
              <SignedMoney paise={figures.gain} /> <SignedPercent value={figures.gainPercent} />
            </>
          ),
        },
        {
          label: "Weight",
          value: `${formatGrams(figures.grams)}${pieces > 1 ? ` in ${pieces}` : ""}`,
        },
        ...(mark ? [{ label: "Marked", value: mark.label }] : []),
        ...(figures.replacement && figures.replacement.total !== figures.worth
          ? [{ label: "To buy today", value: formatPaise(figures.replacement.total) }]
          : []),
      ]}
      noun={holding.name}
      onEdit={onEdit}
      onDelete={onDelete}
    >
      {holding.notes && <p className={shared.muted}>{holding.notes}</p>}
    </RecordCard>
  );
};

/** `/gold`: coins, ornaments, digital gold and bonds, at today's rate in India. */
const GoldPage = () => {
  const { authorisedRequest } = useAuth();
  const { data, isLoading, isFetching, error, refetch, setData } = useCachedRequest(
    "gold",
    getGold,
  );
  const [dialog, setDialog] = useState<{ holding: GoldHolding | null } | null>(null);
  const [isRateOpen, setIsRateOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  /** Counts the changes of the rate, so that the charts follow it. */
  const [rateChanges, setRateChanges] = useState(0);

  const refresh = useCallback(
    () =>
      refreshGold(authorisedRequest).then((portfolio) => {
        setData(portfolio);
        setRateChanges((count) => count + 1);
      }),
    [authorisedRequest, setData],
  );

  /*
   * Gold has no price at all until someone asks for one, and the page is little use without it.
   * So the first visit asks by itself, once. After that only the button does. The past prices of
   * the charts came later than the price, so a visit that finds none asks too.
   */
  const hasAsked = useRef(false);
  const askOnce = useCallback(() => {
    if (hasAsked.current) return;
    hasAsked.current = true;
    // A failure leaves the page as it is, with the refresh button still there.
    refresh().catch(() => undefined);
  }, [refresh]);
  const needsFirstPrice =
    !isFetching && data?.prices.fetchedAt === null && data.prices.refresh.allowed;
  useEffect(() => {
    if (needsFirstPrice) askOnce();
  }, [askOnce, needsFirstPrice]);

  const deletion = usePendingDelete<GoldHolding>(async (holding) => {
    setActionError(null);
    try {
      await deleteGold(authorisedRequest, holding.id);
      refetch();
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
    }
  });

  const addGold = () => setDialog({ holding: null });
  const summary = data?.summary;

  return (
    <WorkspacePage
      title="Gold"
      subtitle="Your coins, ornaments and digital gold: what you paid, and what the gold in them is worth today."
      actions={
        <>
          <PriceRefresh status={data?.prices} onRefresh={refresh} />
          <AddButton onClick={addGold}>Add gold</AddButton>
        </>
      }
    >
      <div className={shared.stack}>
        {(error || actionError) && <ErrorBanner>{actionError ?? error}</ErrorBanner>}
        {isLoading ? (
          <LoadingState label="Loading your gold" />
        ) : data && summary ? (
          <>
            {data.items.length > 0 && (
              <HeroPanel
                testId="gold-hero"
                label="Worth now"
                value={summary.worth === null ? "-" : formatPaise(summary.worth)}
                caption={
                  data.rate.ownRate !== null
                    ? "At your own rate"
                    : data.prices.fetchedAt
                      ? `Rate as of ${formatTimestamp(data.prices.fetchedAt)}`
                      : "No gold rate yet"
                }
                items={[
                  { label: "Paid", value: formatPaise(summary.cost) },
                  {
                    label: "Gain or loss",
                    value: (
                      <span data-tone={heroTone(summary.gain)}>
                        {summary.gain === null
                          ? "-"
                          : `${summary.gain > 0 ? "+" : ""}${formatPaise(summary.gain)}`}
                        {summary.gainPercent !== null && (
                          <small> ({formatPercent(summary.gainPercent)})</small>
                        )}
                      </span>
                    ),
                  },
                  { label: "Weight", value: formatGrams(summary.grams) },
                  { label: "Pure gold in it", value: formatGrams(summary.fineGrams) },
                  ...(summary.charges > 0
                    ? [{ label: "Making and GST paid", value: formatPaise(summary.charges) }]
                    : []),
                ]}
              />
            )}
            {data.items.length === 0 && (
              <EmptyState
                icon={<CoinIcon size="1.5rem" />}
                title="No gold yet"
                message="Add a coin, an ornament or your digital gold to see what it is worth today."
                action={<AddButton onClick={addGold}>Add gold</AddButton>}
                testId="gold-empty"
              />
            )}
            {data.items.length > 0 && (
              <CardGrid>
                {data.items.map((holding) => (
                  <GoldCard
                    key={holding.id}
                    holding={holding}
                    onEdit={() => setDialog({ holding })}
                    onDelete={() => deletion.ask(holding)}
                  />
                ))}
              </CardGrid>
            )}
            {data.kinds.length > 1 && (
              <section className={shared.panel}>
                <PanelHead title="By kind" hint={summary.worth === null ? "At cost" : "Worth now"} />
                <BarList
                  label="Gold by kind"
                  items={data.kinds.map(({ kind, grams, worth, cost }) => ({
                    id: kind,
                    label: GOLD_KIND_LABELS[kind],
                    description: formatGrams(grams),
                    value: worth ?? cost,
                  }))}
                  formatValue={(value) => formatPaise(value)}
                  showShare
                  size="sm"
                />
              </section>
            )}
            <GoldCharts items={data.items} reloadToken={rateChanges} onNoHistory={askOnce} />
            <GoldRatePanel rate={data.rate} onEdit={() => setIsRateOpen(true)} />
            <p className={shared.muted}>
              Worth now is the weight times the purity times today&apos;s rate, before GST. A
              jeweller buying gold back does not return making charges or GST, and may deduct for
              melting. Rates in your city can differ by a little.
            </p>
          </>
        ) : null}
      </div>

      {dialog && (
        <GoldDialog
          holding={dialog.holding}
          rate={data?.rate.perGram ?? null}
          onClose={() => setDialog(null)}
          onSaved={(portfolio) => {
            setData(portfolio);
            setDialog(null);
          }}
        />
      )}
      {isRateOpen && data && (
        <GoldRateDialog
          rate={data.rate}
          onClose={() => setIsRateOpen(false)}
          onSaved={(portfolio) => {
            setData(portfolio);
            setRateChanges((count) => count + 1);
            setIsRateOpen(false);
          }}
        />
      )}
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete gold"
        message={`${deletion.pending?.name ?? "This item"} will be removed from your gold.`}
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => void deletion.confirm()}
      />
    </WorkspacePage>
  );
};

const GoldRoutePage = () => (
  <RequireAuth>
    <GoldPage />
  </RequireAuth>
);

export default GoldRoutePage;
