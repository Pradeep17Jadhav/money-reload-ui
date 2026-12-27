import ReceiptLongFilledIcon from "uireload/icons/ReceiptLongFilled";
import { ActionButton } from "@/components/Elements";
import { formatDateOnly, formatMonthOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { Badge, CellStack, Muted } from "@/components/Records/RecordTable/RecordTable";
import type { TableColumn } from "@/components/Records/RecordTable/RecordTable";
import { EXPIRY_MONTH_OPTIONS, EXPIRY_YEAR_OPTIONS } from "@/constants/cards";
import type { SelectOption } from "@/constants/records";
import BankLogo from "@/components/Cards/BankLogo";
import {
  CARD_SORTS,
  CARD_STATUS_OPTIONS,
  CARD_STATUS_TONE,
  CARD_TYPE_OPTIONS,
  CARD_TYPE_TONE,
  labelForEnumValue,
  sortOptions,
} from "@/constants/records";
import type { MultiFilter } from "@/components/Records/RecordToolbar/RecordToolbar";
import type { SummaryTile } from "@/components/Records/SummaryTiles/SummaryTiles";
import type { CrossFieldRule, FieldConfig } from "@/types/RecordFormTypes";
import { CardType } from "@/types/FinanceTypes";
import type {
  Card,
  CardBillsSummary,
  CardsSummary,
  CardSummaryEntry,
} from "@/types/FinanceTypes";

export const buildCardFields = (
  bankAccountOptions: SelectOption[],
  bankOptionIcon?: (value: string) => React.ReactNode
): FieldConfig[] => [
  { kind: "text", name: "title", label: "card name", required: true, minLength: 1, maxLength: 150 },
  { kind: "select", name: "cardType", label: "card type", required: true, options: CARD_TYPE_OPTIONS },
  {
    kind: "select",
    name: "bankId",
    label: "bank account",
    required: true,
    options: bankAccountOptions,
    ...(bankOptionIcon ? { optionIcon: bankOptionIcon } : {}),
  },
  {
    kind: "text",
    name: "last4",
    label: "last 4 digits",
    required: true,
    maxLength: 4,
    inputMode: "numeric",
    // The rest of the number is never asked for, and never stored.
    pattern: { regex: /^\d{4}$/, message: "Enter exactly four digits." },
  },
  { kind: "select", name: "expiryMonth", isExtra: true, label: "expiry month", options: EXPIRY_MONTH_OPTIONS, numeric: true },
  { kind: "select", name: "expiryYear", isExtra: true, label: "expiry year", options: EXPIRY_YEAR_OPTIONS, numeric: true },
  {
    kind: "number",
    name: "billGenerationDay",
    label: "bill generation day",
    required: true,
    min: 1,
    max: 31,
    visibleWhen: { name: "cardType", equals: CardType.CREDIT },
  },
  {
    kind: "number",
    name: "billDueDay",
    label: "bill due day",
    required: true,
    min: 1,
    max: 31,
    visibleWhen: { name: "cardType", equals: CardType.CREDIT },
  },
  { kind: "money", name: "creditLimit", isExtra: true, label: "credit limit" },
  {
    kind: "switch",
    name: "upiEnabled",
    label: "UPI enabled",
    visibleWhen: { name: "cardType", equals: CardType.CREDIT },
  },
  { kind: "select", name: "status", isExtra: true, label: "status", options: CARD_STATUS_OPTIONS },
  { kind: "text", name: "notes", isExtra: true, label: "notes", maxLength: 2000, multiline: true },
];

/** Backward-compatible default; pages should prefer buildCardFields with real bank accounts. */
export const CARD_FIELDS: FieldConfig[] = buildCardFields([]);

/** Expiry is all-or-nothing: a month without a year describes no date at all. */
export const CARD_RULES: CrossFieldRule[] = [
  {
    fields: ["expiryMonth", "expiryYear"],
    isValid: (values) => {
      const month = String(values.expiryMonth ?? "").trim();
      const year = String(values.expiryYear ?? "").trim();

      return (!month && !year) || (month.length > 0 && year.length > 0);
    },
    message: "Enter both the expiry month and year, or leave both blank.",
    attachTo: "expiryYear",
  },
];

/**
 * The table's columns.
 *
 * Pending due is read from the cards summary rather than from the card record, because a card
 * does not know its bills. A credit card with nothing unpaid still appears in that summary with
 * zeros, which is what lets this cell say "Nothing pending" rather than "—".
 */
export const cardColumns = (
  summary: CardsSummary | null,
  onViewBills: (card: Card) => void
): TableColumn<Card>[] => {
  const byCard = new Map<string, CardSummaryEntry>(
    (summary?.byCard ?? []).map((entry) => [entry.cardId, entry])
  );

  return [
    {
      key: "title",
      header: "Card",
      render: (card) => (
        <CellStack
          primary={
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <BankLogo bankName={card.bankName} size={22} />
              <span>{card.title}</span>
            </span>
          }
          secondary={card.bankName}
        />
      ),
    },
    {
      key: "number",
      header: "Number",
      render: (card) => card.maskedNumber,
    },
    {
      key: "cardType",
      header: "Type",
      render: (card) => (
        <Badge tone={CARD_TYPE_TONE[card.cardType]}>
          {labelForEnumValue(card.cardType)}
        </Badge>
      ),
    },
    {
      key: "cycle",
      header: "Billing cycle",
      render: (card) =>
        card.cardType === CardType.CREDIT &&
        card.billGenerationDay !== null &&
        card.billDueDay !== null ? (
          <CellStack
            primary={`Generated on ${card.billGenerationDay}`}
            secondary={`Due on ${card.billDueDay}`}
          />
        ) : (
          <Muted>—</Muted>
        ),
    },
    {
      key: "creditLimit",
      header: "Limit",
      numeric: true,
      render: (card) => (card.creditLimit === null ? "-" : formatPaise(card.creditLimit)),
    },
    {
      key: "pending",
      header: "Pending due",
      numeric: true,
      render: (card) => {
        if (card.cardType !== CardType.CREDIT) {
          return <Muted>—</Muted>;
        }

        // The summary is still being read; a zero here would read as "nothing owed".
        if (summary === null) {
          return "-";
        }

        const entry = byCard.get(card.id);

        if (!entry) {
          return "-";
        }

        return (
          <CellStack
            primary={formatPaise(entry.outstandingAmount)}
            secondary={
              entry.overdueAmount > 0 ? (
                <Badge tone="danger">
                  Overdue — due {formatDateOnly(entry.nextDueDate)}
                </Badge>
              ) : entry.pendingBills > 0 ? (
                `Due ${formatDateOnly(entry.nextDueDate)}`
              ) : (
                "Nothing pending"
              )
            }
          />
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (card) => (
        <Badge tone={CARD_STATUS_TONE[card.status]}>
          {labelForEnumValue(card.status)}
        </Badge>
      ),
    },
    {
      key: "bills",
      header: "Bills",
      render: (card) =>
        card.cardType === CardType.CREDIT ? (
          <ActionButton
            size="sm"
            startIcon={<ReceiptLongFilledIcon size="1.25rem" />}
            onClick={() => onViewBills(card)}
            aria-label={`View bills for ${card.title}`}
          >
            Bills
          </ActionButton>
        ) : (
          <Muted>—</Muted>
        ),
    },
  ];
};

export const CARD_FILTERS: MultiFilter[] = [
  { key: "cardType", label: "Card type", options: CARD_TYPE_OPTIONS },
  { key: "status", label: "Status", options: CARD_STATUS_OPTIONS },
];

export const CARD_SORT_OPTIONS = sortOptions(CARD_SORTS);

/**
 * The tiles above the table.
 *
 * The first three describe the **current statement month**, which is what the bills summary is
 * asked for. Outstanding and credit limit are card-wide figures and deliberately say so, because
 * a month's pending amount and a card's total unpaid balance are different questions.
 */
export const cardSummaryTiles = (
  bills: CardBillsSummary | null,
  cards: CardsSummary | null
): SummaryTile[] => {
  if (!bills) {
    return [];
  }

  const tiles: SummaryTile[] = [
    {
      label: "Billed",
      value: formatPaise(bills.totalDue),
      subValue: `${bills.billCount} bill${bills.billCount === 1 ? "" : "s"} — ${formatMonthOnly(bills.month)}`,
    },
    {
      label: "Paid",
      value: formatPaise(bills.totalPaid),
      subValue: `${bills.paidCount} paid`,
    },
    {
      label: "Pending",
      value: formatPaise(bills.totalPending),
      // A minimum payment leaves an amount but no pending bill.
      subValue:
        bills.pendingCount === 0 && bills.totalPending > 0
          ? "left after minimum payments"
          : `${bills.pendingCount} pending`,
    },
  ];

  // Said only when there is something to say: an "Overdue ₹0" tile is noise, and it would draw
  // the eye away from the month's real figures.
  if (bills.totalOverdue > 0) {
    tiles.push({
      label: "Overdue",
      value: formatPaise(bills.totalOverdue),
      subValue: `${bills.overdueCount} overdue`,
    });
  }

  if (cards) {
    tiles.push(
      {
        label: "Outstanding",
        value: formatPaise(cards.totalOutstanding),
        subValue: "across all bills",
      },
      {
        label: "Credit limit",
        value: formatPaise(cards.totalCreditLimit),
        subValue: `${cards.creditCards} credit card${cards.creditCards === 1 ? "" : "s"}`,
      }
    );
  }

  return tiles;
};
