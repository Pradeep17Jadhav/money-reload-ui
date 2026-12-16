"use client";

import { useMemo } from "react";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import classnames from "classnames";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";
import { FieldGroup } from "@/components/Records/Field/Field";
import SummaryTiles from "@/components/Records/SummaryTiles/SummaryTiles";
import AddButton from "@/components/Common/AddButton/AddButton";
import BankLogo from "@/components/Cards/BankLogo";
import {
  CardGrid,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  StatusPill,
  WorkspacePage,
} from "@/components/Workspace";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { NO_FILTERS, useRecordSummary } from "@/hooks/Finance/useRecordSummary";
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

import styles from "./CardsPage.module.css";

type CardKind = "credit" | "debit";

const CONFIG: Record<
  CardKind,
  { type: CardType; title: string; subtitle: string; noun: string }
> = {
  credit: {
    type: CardType.CREDIT,
    title: "Credit Cards",
    subtitle: "Your credit cards, their limits and this month's bills.",
    noun: "credit card",
  },
  debit: {
    type: CardType.DEBIT,
    title: "Debit Cards",
    subtitle: "The debit cards linked to your bank accounts.",
    noun: "debit card",
  },
};

const STATUS_TONE: Record<string, "success" | "warning" | "error" | "neutral"> =
  {
    [CardStatus.ACTIVE]: "success",
  };

/** One card drawn as a card: bank, number, expiry and, for credit, the limit. */
const PaymentCardTile = ({
  card,
  kind,
  noun,
  onEdit,
  onDelete,
}: {
  card: Card;
  kind: CardKind;
  noun: string;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <article className={styles.tile} data-testid="entity-card">
    <div className={classnames(styles.face, styles[kind])}>
      <div className={styles.faceTop}>
        <span className={styles.bank}>
          <BankLogo bankName={card.bankName} size={26} />
          <span className={styles.bankName}>{card.bankName}</span>
        </span>
        <span className={styles.kindLabel}>
          {kind === "credit" ? "Credit" : "Debit"}
        </span>
      </div>
      <div className={styles.number} aria-label={`Card ending ${card.last4}`}>
        •••• •••• •••• {card.last4}
      </div>
      <div className={styles.faceBottom}>
        <span className={styles.cardTitle}>{card.title}</span>
        {card.expiry ? (
          <span className={styles.expiry}>
            <span className={styles.expiryLabel}>Valid thru</span>
            {card.expiry}
          </span>
        ) : null}
      </div>
    </div>
    <div className={styles.details}>
      <div className={styles.facts}>
        <StatusPill tone={STATUS_TONE[card.status] ?? "neutral"}>
          {card.status}
        </StatusPill>
        {card.creditLimit !== null && kind === "credit" ? (
          <span className={styles.fact}>
            Limit {formatPaise(card.creditLimit)}
          </span>
        ) : null}
        {card.billDueDay ? (
          <span className={styles.fact}>Due on day {card.billDueDay}</span>
        ) : null}
      </div>
      <div className={styles.actions}>
        <Tooltip title="Edit">
          <IconButton size="small" onClick={onEdit} aria-label={`Edit ${noun}`}>
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete">
          <IconButton
            size="small"
            color="error"
            onClick={onDelete}
            aria-label={`Delete ${noun}`}
          >
            <DeleteOutlineOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  </article>
);

/** Summary tiles for credit cards: limits, outstanding and this month's bills. */
const CreditSummary = ({ reloadToken }: { reloadToken: number }) => {
  const cardsSummary = useRecordSummary(
    getCardsSummary,
    NO_FILTERS,
    reloadToken,
  );
  const currentMonth = useMemo(() => todayAsMonth(), []);
  const billsQuery = useMemo(() => ({ month: currentMonth }), [currentMonth]);
  const billsSummary = useRecordSummary(
    getCardBillsSummary,
    billsQuery,
    reloadToken,
  );

  return (
    <SummaryTiles
      tiles={cardSummaryTiles(billsSummary.summary, cardsSummary.summary)}
      isLoading={billsSummary.isLoading || cardsSummary.isLoading}
      error={billsSummary.error ?? cardsSummary.error}
    />
  );
};

/** The credit- and debit-card screens; they differ only in the card type and the summary. */
const CardsPage = ({ kind }: { kind: CardKind }) => {
  const config = CONFIG[kind];
  const baseQuery = useMemo(() => ({ cardType: [config.type] }), [config.type]);
  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) =>
    listBanks(req, { limit: 100 }),
  );

  const bankOptions: SelectOption[] = useMemo(
    () =>
      bankAccounts.map((b) => ({
        value: b.id,
        label: `${b.name} •••• ${b.accountLast4}`,
      })),
    [bankAccounts],
  );
  const bankNameById = useMemo(
    () => new Map(bankAccounts.map((b) => [b.id, b.name])),
    [bankAccounts],
  );
  const fields = useMemo(
    () =>
      buildCardFields(bankOptions, (value) => (
        <BankLogo bankName={bankNameById.get(value) ?? ""} size={18} />
      )),
    [bankOptions, bankNameById],
  );

  const collection = useRecordCollection<Card>({
    list: listCards,
    remove: deleteCard,
    baseQuery,
    cacheKey: `${kind}Cards`,
  });
  const screen = useRecordsScreen<Card>({
    fields,
    crossFieldRules: CARD_RULES,
    createDefaults: {
      cardType: config.type,
      status: CardStatus.ACTIVE,
      bankId: "",
    },
    recordToValues: (card) => card as unknown as Record<string, unknown>,
    getId: (card) => card.id,
    create: createCard,
    update: updateCard,
    remove: deleteCard,
    onMutated: collection.refetch,
  });

  const {
    mode,
    values,
    visibleFields,
    errors,
    banner,
    isSubmitting,
    isDialogOpen,
    isDeleteOpen,
  } = screen;
  const addLabel = `Add ${config.noun}`;

  return (
    <RequireAuth>
      <WorkspacePage
        title={config.title}
        subtitle={config.subtitle}
        actions={<AddButton onClick={screen.openCreate}>{addLabel}</AddButton>}
      >
        {kind === "credit" ? (
          <CreditSummary reloadToken={collection.reloadToken} />
        ) : null}

        {collection.error && <ErrorBanner>{collection.error}</ErrorBanner>}

        {collection.isLoading ? (
          <LoadingState label={`Loading ${config.noun}s`} />
        ) : collection.items.length === 0 ? (
          <EmptyState
            icon={<CreditCardOutlinedIcon />}
            title={`No ${config.noun}s yet.`}
            message="Only the last four digits are stored. Never the full number."
            action={
              <AddButton onClick={screen.openCreate}>{addLabel}</AddButton>
            }
          />
        ) : (
          <CardGrid>
            {collection.items.map((card) => (
              <PaymentCardTile
                key={card.id}
                card={card}
                kind={kind}
                noun={config.noun}
                onEdit={() => screen.openEdit(card)}
                onDelete={() => screen.askDelete(card)}
              />
            ))}
          </CardGrid>
        )}
      </WorkspacePage>

      <RecordDialog
        open={isDialogOpen}
        title={mode === "edit" ? `Edit ${config.noun}` : addLabel}
        banner={banner}
        isSubmitting={isSubmitting}
        submitLabel={mode === "edit" ? "save changes" : addLabel.toLowerCase()}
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

      <ConfirmDialog
        open={isDeleteOpen}
        title={`Delete ${config.noun}`}
        message={`This ${config.noun} will be removed from your records.`}
        busy={collection.isMutating}
        onCancel={() => screen.closeDelete()}
        onConfirm={() => void screen.confirmDelete()}
      />
    </RequireAuth>
  );
};

export default CardsPage;
