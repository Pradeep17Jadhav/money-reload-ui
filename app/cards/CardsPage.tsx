"use client";

import { useCallback, useMemo, useState } from "react";
import RecordsPage from "@/components/Records/RecordsPage/RecordsPage";
import BillHistoryDialog from "@/components/Cards/BillHistoryDialog/BillHistoryDialog";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { useRecordSummary } from "@/hooks/Finance/useRecordSummary";
import { NO_FILTERS } from "@/hooks/Finance/useRecordSummary";
import {
  createCard,
  deleteCard,
  getCardBillsSummary,
  getCardsSummary,
  listCards,
  updateCard,
} from "@/services/finance/records";
import type { Card } from "@/types/FinanceTypes";
import { CardStatus } from "@/types/FinanceTypes";
import { todayAsMonth } from "@/helpers/dates";
import {
  CARD_FIELDS,
  CARD_FILTERS,
  CARD_RULES,
  CARD_SORT_OPTIONS,
  cardColumns,
  cardSummaryTiles,
} from "@/components/Cards/CardsConfig";

const CardsPage = () => {
  const collection = useRecordCollection<Card>({
    list: listCards,
    remove: deleteCard,
    cacheKey: "cards",
  });

  const screen = useRecordsScreen<Card>({
    fields: CARD_FIELDS,
    crossFieldRules: CARD_RULES,
    createDefaults: { status: CardStatus.ACTIVE },
    recordToValues: (card) => card as unknown as Record<string, unknown>,
    getId: (card) => card.id,
    create: createCard,
    update: updateCard,
    remove: deleteCard,
    onMutated: collection.refetch,
  });

  // Two different `/summary` shapes feed this screen: the card-wide overview (per-card pending
  // due) and the current month's bills (the tiles at the top). They share a reload token so a
  // create, edit or delete refreshes both together.
  const cardsSummary = useRecordSummary(getCardsSummary, NO_FILTERS, collection.reloadToken);

  const currentMonth = useMemo(() => todayAsMonth(), []);
  const billsQuery = useMemo(() => ({ month: currentMonth }), [currentMonth]);
  const billsSummary = useRecordSummary(
    getCardBillsSummary,
    billsQuery,
    collection.reloadToken
  );

  const pendingByCard = useMemo(
    () => new Map((cardsSummary.summary?.byCard ?? []).map((entry) => [entry.cardId, entry])),
    [cardsSummary.summary]
  );

  const [history, setHistory] = useState<{ open: boolean; card: Card | null }>({
    open: false,
    card: null,
  });

  const columns = useMemo(
    () => cardColumns(cardsSummary.summary, (card) => setHistory({ open: true, card })),
    [cardsSummary.summary]
  );

  const closeHistory = useCallback(() => {
    setHistory({ open: false, card: null });
  }, []);

  const handleChanged = useCallback(() => {
    collection.refetch();
  }, [collection]);

  const historyPending = history.card
    ? pendingByCard.get(history.card.id) ?? null
    : null;

  return (
    <>
      <RecordsPage
        title="Cards"
        subtitle="The cards you hold, and what their monthly bills come to."
        addLabel="Add card"
        submitLabel="add card"
        editSubmitLabel="save changes"
        emptyMessage="No cards yet. Add your first one to start tracking what you owe."
        caption="card"
        deleteMessage="This card will be removed from your records, along with its bill history, and from every total. It cannot be undone from here."
        columns={columns}
        sortOptions={CARD_SORT_OPTIONS}
        filters={CARD_FILTERS}
        summaryTiles={cardSummaryTiles(billsSummary.summary, cardsSummary.summary)}
        summaryError={billsSummary.error ?? cardsSummary.error}
        isSummaryLoading={billsSummary.isLoading || cardsSummary.isLoading}
        collection={collection}
        screen={screen}
      />

      <BillHistoryDialog
        open={history.open}
        card={history.card}
        pending={historyPending}
        onClose={closeHistory}
        onChanged={handleChanged}
      />
    </>
  );
};

export default CardsPage;
