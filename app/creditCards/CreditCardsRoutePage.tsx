"use client";

import { useMemo } from "react";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import EntityCard from "@/components/Common/EntityCard/EntityCard";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";
import { FieldGroup } from "@/components/Records/Field/Field";
import SummaryTiles from "@/components/Records/SummaryTiles/SummaryTiles";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { useRecordSummary } from "@/hooks/Finance/useRecordSummary";
import { NO_FILTERS } from "@/hooks/Finance/useRecordSummary";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import {
  createCard,
  deleteCard,
  getCardBillsSummary,
  getCardsSummary,
  listBanks,
  listCards,
  updateCard,
} from "@/services/finance/records";
import type { Bank, Card } from "@/types/FinanceTypes";
import { CardStatus, CardType } from "@/types/FinanceTypes";
import {
  buildCardFields,
  CARD_RULES,
  cardSummaryTiles,
} from "@/components/Cards/CardsConfig";
import { formatPaise } from "@/helpers/money";
import { todayAsMonth } from "@/helpers/dates";
import type { SelectOption } from "@/constants/records";
import BankLogo from "@/components/Cards/BankLogo";

const CreditCardsPage = () => {
  const baseQuery = useMemo(() => ({ cardType: [CardType.CREDIT] }), []);
  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) => listBanks(req, { limit: 100 }));

  const bankOptions: SelectOption[] = useMemo(
    () =>
      bankAccounts.map((b) => ({
        value: b.id,
        label: `${b.name} •••• ${b.accountLast4}`,
      })),
    [bankAccounts]
  );

  const bankNameById = useMemo(() => new Map(bankAccounts.map((b) => [b.id, b.name])), [bankAccounts]);
  const fields = useMemo(
    () =>
      buildCardFields(bankOptions, (value) => (
        <BankLogo bankName={bankNameById.get(value) ?? ""} size={18} />
      )),
    [bankOptions, bankNameById]
  );

  const collection = useRecordCollection<Card>({
    list: listCards,
    remove: deleteCard,
    baseQuery,
    cacheKey: "creditCards",
  });
  const screen = useRecordsScreen<Card>({
    fields,
    crossFieldRules: CARD_RULES,
    createDefaults: { cardType: CardType.CREDIT, status: CardStatus.ACTIVE, bankId: "" },
    recordToValues: (card) => card as unknown as Record<string, unknown>,
    getId: (card) => card.id,
    create: createCard,
    update: updateCard,
    remove: deleteCard,
    onMutated: collection.refetch,
  });
  const cardsSummary = useRecordSummary(getCardsSummary, NO_FILTERS, collection.reloadToken);
  const currentMonth = useMemo(() => todayAsMonth(), []);
  const billsQuery = useMemo(() => ({ month: currentMonth }), [currentMonth]);
  const billsSummary = useRecordSummary(getCardBillsSummary, billsQuery, collection.reloadToken);

  const { mode, values, visibleFields, errors, banner, isSubmitting, isDialogOpen, isDeleteOpen } =
    screen;

  return (
    <AppShell>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Credit Cards</h1>
        <button
          onClick={screen.openCreate}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            background: "var(--primary)",
            color: "#fff",
            border: "none",
            cursor: "pointer",
          }}
        >
          Add credit card
        </button>
      </div>

      <SummaryTiles
        tiles={cardSummaryTiles(billsSummary.summary, cardsSummary.summary)}
        isLoading={billsSummary.isLoading || cardsSummary.isLoading}
        error={billsSummary.error ?? cardsSummary.error}
      />

      {collection.error && <p style={{ color: "var(--loss)" }}>{collection.error}</p>}

      {collection.isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
          <CircularProgress size={28} />
        </div>
      ) : collection.items.length === 0 ? (
        <p style={{ color: "var(--foreground-secondary)" }}>No credit cards yet.</p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "stretch" }}>
          {collection.items.map((card) => (
            <EntityCard
              key={card.id}
              title={card.title}
              meta={
                <>
                  <span>
                    {card.bankName} · ····{card.last4}
                  </span>
                  <span>{card.status}</span>
                  {card.creditLimit !== null && <span>Limit: {formatPaise(card.creditLimit)}</span>}
                  {card.expiry && <span>Expires: {card.expiry}</span>}
                </>
              }
              onEdit={() => screen.openEdit(card)}
              onDelete={() => screen.askDelete(card)}
            />
          ))}
        </div>
      )}

      <RecordDialog
        open={isDialogOpen}
        title={mode === "edit" ? "Edit credit card" : "Add credit card"}
        banner={banner}
        isSubmitting={isSubmitting}
        submitLabel={mode === "edit" ? "save changes" : "add credit card"}
        onClose={screen.close}
        onSubmit={() => {
          void screen.submit();
        }}
      >
        <form
          id="record-form"
          onSubmit={(e) => {
            e.preventDefault();
            void screen.submit();
          }}
        >
          <FieldGroup
            fields={visibleFields}
            values={values}
            errors={errors}
            onChange={screen.handleChange}
            onBlur={screen.handleBlur}
          />
        </form>
      </RecordDialog>

      <AppDialog open={isDeleteOpen} onClose={() => screen.closeDelete()} size="sm" fullScreen>
        <DialogTitle>Delete credit card</DialogTitle>
        <DialogContent>
          <p>This credit card will be removed from your records.</p>
        </DialogContent>
        <DialogActions>
          <button type="button" onClick={() => screen.closeDelete()} disabled={collection.isMutating}>
            Cancel
          </button>
          <button type="button" onClick={() => void screen.confirmDelete()} disabled={collection.isMutating}>
            Delete
          </button>
        </DialogActions>
      </AppDialog>
    </AppShell>
  );
};

export default CreditCardsPage;
