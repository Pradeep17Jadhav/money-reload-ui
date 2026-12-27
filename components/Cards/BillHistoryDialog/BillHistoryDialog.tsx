"use client";

import { useCallback, useEffect, useState } from "react";
import AddIcon from "uireload/icons/Add";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  Spinner,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import CreditCardIcon from "uireload/icons/CreditCardOutlined";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatMonthOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { Badge, CellStack, RecordTable } from "@/components/Records/RecordTable/RecordTable";
import type { TableColumn } from "@/components/Records/RecordTable/RecordTable";
import { MAX_PAGE_LIMIT, labelForEnumValue } from "@/constants/records";
import { deleteCardBill, listCardBills, listCardStatements } from "@/services/finance/records";
import StatementSpend from "@/components/Cards/StatementSpend/StatementSpend";
import { canHaveBills } from "@/components/Cards/cardBillDates";
import BankLogo from "@/components/Cards/BankLogo";
import CardBillDialog from "@/components/Cards/CardBillDialog/CardBillDialog";
import { CardBillPaymentType } from "@/types/FinanceTypes";
import type { Card, CardBill, CardStatement, CardSummaryEntry } from "@/types/FinanceTypes";

import styles from "./BillHistoryDialog.module.css";

type Props = {
  open: boolean;
  card: Card | null;
  /** The card's unpaid position from `/cards/summary`, if it has been read. */
  pending: CardSummaryEntry | null;
  onClose: () => void;
  /** Called after any bill change, so the page re-reads its rows and totals. */
  onChanged: () => void;
};

const BILL_COLUMNS: TableColumn<CardBill>[] = [
  {
    key: "month",
    header: "Month",
    render: (bill) => (
      <CellStack
        primary={formatMonthOnly(bill.month)}
        secondary={`Generated ${formatDateOnly(bill.generationDate)}`}
      />
    ),
  },
  {
    key: "due",
    header: "Due",
    render: (bill) => formatDateOnly(bill.dueDate),
  },
  {
    key: "amount",
    header: "Amount",
    numeric: true,
    render: (bill) => (
      <CellStack
        primary={formatPaise(bill.amount)}
        secondary={bill.minimumDue !== null ? `Minimum ${formatPaise(bill.minimumDue)}` : undefined}
      />
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (bill) =>
      bill.carriedAmount > 0 ? (
        <Badge tone="warning">Minimum paid</Badge>
      ) : bill.isPaid ? (
        <Badge tone="success">Paid</Badge>
      ) : bill.isOverdue ? (
        <Badge tone="danger">Overdue</Badge>
      ) : (
        <Badge tone="warning">Pending</Badge>
      ),
  },
  {
    key: "paid",
    header: "Paid",
    render: (bill) =>
      bill.isPaid ? (
        <CellStack
          primary={
            bill.settledByBillId
              ? "With a later bill"
              : `${formatPaise(bill.paidAmount)}${
                  bill.paymentType === CardBillPaymentType.TOTAL_OUTSTANDING
                    ? " (total outstanding)"
                    : ""
                }`
          }
          secondary={[
            formatDateOnly(bill.paymentDate),
            bill.paymentSource ? labelForEnumValue(bill.paymentSource) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      ) : (
        "-"
      ),
  },
];

/**
 * One card's bill history, with the card's current unpaid position above it.
 *
 * The pending figure is passed in from `/cards/summary` rather than summed from this list: the
 * list is the latest {@link MAX_PAGE_LIMIT} bills, while the summary covers every unpaid bill on
 * the card, including older ones the dialog does not draw.
 */
const BillHistoryDialog = ({ open, card, pending, onClose, onChanged }: Props) => {
  const { authorisedRequest } = useAuth();
  const cardId = card?.id ?? "";

  const [bills, setBills] = useState<CardBill[]>([]);
  const [totalBills, setTotalBills] = useState(0);
  const [statements, setStatements] = useState<CardStatement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [billForm, setBillForm] = useState<{
    open: boolean;
    bill: CardBill | null;
  }>({ open: false, bill: null });

  const [pendingDelete, setPendingDelete] = useState<CardBill | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // A different card, or a closed dialog, must not keep the previous card's open forms.
  useEffect(() => {
    setBillForm({ open: false, bill: null });
    setPendingDelete(null);
    setDeleteError(null);
  }, [cardId, open]);

  useEffect(() => {
    if (!open || !cardId) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [result, spend] = await Promise.all([
          listCardBills(authorisedRequest, cardId, {
            limit: MAX_PAGE_LIMIT,
            sort: "month",
            order: "desc",
          }),
          listCardStatements(authorisedRequest, cardId),
        ]);

        if (!cancelled) {
          setStatements(spend.statements);
          setBills(result.items);
          setTotalBills(result.meta.total);
        }
      } catch (thrown) {
        if (!cancelled) {
          setBills([]);
          setStatements([]);
          setTotalBills(0);
          setError(getAuthErrorCopy(thrown).banner);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, cardId, open, reloadToken]);

  const handleBillSaved = useCallback(() => {
    setBillForm({ open: false, bill: null });
    setReloadToken((token) => token + 1);
    onChanged();
  }, [onChanged]);

  const confirmDelete = useCallback(async () => {
    if (!card || !pendingDelete) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteCardBill(authorisedRequest, card.id, pendingDelete.id);
      setPendingDelete(null);
      setReloadToken((token) => token + 1);
      onChanged();
    } catch (thrown) {
      setDeleteError(getAuthErrorCopy(thrown).banner);
    } finally {
      setIsDeleting(false);
    }
  }, [authorisedRequest, card, onChanged, pendingDelete]);

  return (
    <>
      <AppDialog open={open} onClose={onClose} size="md" testId="card-bills-dialog">
        <DialogTitle>{card ? `${card.title} · ${card.maskedNumber}` : "Card bills"}</DialogTitle>

        <DialogContent>
          <div className={styles.pending}>
            <DialogPreview
              testId="card-bills-pending"
              isApart
              icon={
                card ? (
                  <BankLogo bankName={card.bankName} size={30} />
                ) : (
                  <CreditCardIcon size="1.5rem" aria-hidden="true" />
                )
              }
              title="Pending due"
              subtitle={
                pending === null
                  ? "Reading this card's unpaid bills…"
                  : pending.pendingBills > 0
                    ? `${pending.pendingBills} bill${pending.pendingBills === 1 ? "" : "s"}`
                    : pending.outstandingAmount > 0
                      ? "Left after the minimum payment. It will be on your next bill."
                      : "No pending bills"
              }
              amount={pending ? formatPaise(pending.outstandingAmount) : "-"}
              facts={[
                ...(pending && pending.pendingBills > 0
                  ? [{ label: "Next due", value: formatDateOnly(pending.nextDueDate) }]
                  : []),
                ...(pending && pending.overdueAmount > 0
                  ? [{ label: "Overdue", value: formatPaise(pending.overdueAmount) }]
                  : []),
              ]}
            />
          </div>

          <DialogBanner message={error} testId="card-bills-error" />

          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Bill history</h3>
            {!isLoading && totalBills > 0 && (
              <span className={styles.sectionMeta}>
                {totalBills} bill{totalBills === 1 ? "" : "s"}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className={styles.loading} role="status" aria-live="polite">
              <Spinner size={24} label="Loading bills" />
              <span>Loading bills</span>
            </div>
          ) : (
            <RecordTable
              columns={BILL_COLUMNS}
              items={bills}
              getId={(bill) => bill.id}
              onEdit={(bill) => setBillForm({ open: true, bill })}
              onDelete={(bill) => {
                setDeleteError(null);
                setPendingDelete(bill);
              }}
              emptyMessage="No bills recorded for this card yet."
              caption="card bill"
            />
          )}

          {!isLoading && totalBills > bills.length && (
            <p className={styles.helper}>
              Showing the most recent {bills.length} of {totalBills} bills.
            </p>
          )}

          {!isLoading && <StatementSpend statements={statements} />}

          <p className={styles.helper}>
            What you pay is added to your expenses on the payment date and is not counted again in
            spending totals. Edit a bill to mark it paid.
          </p>
        </DialogContent>

        <DialogActions className={styles.actions}>
          <ActionButton variant="outline" onClick={onClose} data-testid="card-bills-close">
            Close
          </ActionButton>
          <ActionButton
            variant="solid"
            onClick={() => setBillForm({ open: true, bill: null })}
            disabled={!canHaveBills(card)}
            data-testid="card-bills-add"
            startIcon={<AddIcon />}
          >
            Add bill
          </ActionButton>
        </DialogActions>
      </AppDialog>

      <CardBillDialog
        open={billForm.open}
        card={card}
        bill={billForm.bill}
        onClose={() => setBillForm({ open: false, bill: null })}
        onSaved={handleBillSaved}
      />

      <AppDialog
        open={pendingDelete !== null}
        onClose={isDeleting ? undefined : () => setPendingDelete(null)}
        size="xs"
        fullScreen={false}
        busy={isDeleting}
      >
        <DialogTitle>Delete bill</DialogTitle>
        <DialogContent>
          <DialogBanner message={deleteError} />
          {pendingDelete && (
            <p className={styles.confirmCopy}>
              Delete the {formatMonthOnly(pendingDelete.month)} bill of{" "}
              {formatPaise(pendingDelete.amount)}? This cannot be undone from here.
            </p>
          )}
        </DialogContent>
        <DialogActions className={styles.actions}>
          <ActionButton
            variant="outline"
            onClick={() => setPendingDelete(null)}
            disabled={isDeleting}
            data-testid="card-bill-delete-cancel"
          >
            Cancel
          </ActionButton>
          <ActionButton
            variant="solid"
            onClick={() => {
              void confirmDelete();
            }}
            disabled={isDeleting}
            data-testid="card-bill-delete-confirm"
            loading={isDeleting}
          >
            Delete
          </ActionButton>
        </DialogActions>
      </AppDialog>
    </>
  );
};

export default BillHistoryDialog;
