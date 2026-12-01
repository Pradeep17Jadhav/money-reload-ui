"use client";

import { useMemo } from "react";
import RecordsPage from "@/components/Records/RecordsPage/RecordsPage";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { useRecordSummary } from "@/hooks/Finance/useRecordSummary";
import { NO_FILTERS } from "@/hooks/Finance/useRecordSummary";
import {
  createCard,
  deleteCard,
  getCardsSummary,
  listCards,
  updateCard,
} from "@/services/finance/records";
import type { Card } from "@/types/FinanceTypes";
import { CardStatus, CardType } from "@/types/FinanceTypes";
import { todayAsMonth } from "@/helpers/dates";
import {
  CARD_FIELDS,
  CARD_FILTERS,
  CARD_RULES,
  CARD_SORT_OPTIONS,
  cardColumns,
  cardSummaryTiles,
} from "@/components/Cards/CardsConfig";

const CreditCardsPage = () => {
  const baseQuery = useMemo(() => ({ cardType: [CardType.CREDIT] }), []);
  const collection = useRecordCollection<Card>({ list: listCards, remove: deleteCard, baseQuery, cacheKey: "creditCards" });
  const screen = useRecordsScreen<Card>({
    fields: CARD_FIELDS,
    crossFieldRules: CARD_RULES,
    createDefaults: { cardType: CardType.CREDIT, status: CardStatus.ACTIVE },
    recordToValues: (card) => card as unknown as Record<string, unknown>,
    getId: (card) => card.id,
    create: createCard,
    update: updateCard,
    remove: deleteCard,
    onMutated: collection.refetch,
  });
  const summary = useRecordSummary(getCardsSummary, NO_FILTERS, collection.reloadToken);
  const columns = useMemo(() => cardColumns(summary.summary ?? null, (_card: Card) => {}), [summary.summary]);

  return (
    <AppShell>
      <RecordsPage
      title="Credit Cards"
      subtitle="Credit cards and their monthly bills."
      addLabel="Add credit card"
      submitLabel="add credit card"
      editSubmitLabel="save changes"
      emptyMessage="No credit cards yet."
      caption="credit card"
      deleteMessage="This credit card will be removed."
      columns={columns}
      sortOptions={CARD_SORT_OPTIONS}
      filters={CARD_FILTERS}
      summaryTiles={cardSummaryTiles(null, null)}
      summaryError={summary.error}
      isSummaryLoading={summary.isLoading}
      collection={collection}
      screen={screen}
    />
    </AppShell>
  );
};

export default CreditCardsPage;
