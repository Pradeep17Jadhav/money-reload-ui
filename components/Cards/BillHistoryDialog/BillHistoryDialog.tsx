"use client";

import { useCallback, useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatMonthOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { Badge, CellStack, RecordTable } from "@/components/Records/RecordTable/RecordTable";
import type { TableColumn } from "@/components/Records/RecordTable/RecordTable";
import { MAX_PAGE_LIMIT, labelForEnumValue } from "@/constants/records";
import { deleteCardBill, listCardBills } from "@/services/finance/records";
import { canHaveBills } from "@/components/Cards/cardBillDates";
import BankLogo from "@/components/Cards/BankLogo";
import CardBillDialog from "@/components/Cards/CardBillDialog/CardBillDialog";
import type { Card, CardBill, CardSummaryEntry } from "@/types/FinanceTypes";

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
    render: (bill) => formatPaise(bill.amount),
  },
  {
    key: "status",
    header: "Status",
    render: (bill) =>
      bill.isPaid ? (
        <Badge tone="success">Paid</Badge>
      ) : bill.isOverdue ? (
        <Badge tone="error">Overdue</Badge>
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
          primary={formatDateOnly(bill.paymentDate)}
          secondary={
            bill.paymentSource ? labelForEnumValue(bill.paymentSource) : undefined
          }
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
        const result = await listCardBills(authorisedRequest, cardId, {
          limit: MAX_PAGE_LIMIT,
          sort: "month",
          order: "desc",
        });

        if (!cancelled) {
          setBills(result.items);
          setTotalBills(result.meta.total);
        }
      } catch (thrown) {
        if (!cancelled) {
          setBills([]);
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
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        data-testid="card-bills-dialog"
      >
        <DialogTitle>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            {card ? <BankLogo bankName={card.bankName} size={26} /> : null}
            {card ? `${card.title} · ${card.maskedNumber}` : "Card bills"}
          </span>
        </DialogTitle>

        <DialogContent>
          <div className={styles.pendingPanel} data-testid="card-bills-pending">
            <div>
              <span className={styles.pendingLabel}>Pending due</span>
              <span className={styles.pendingValue}>
                {pending ? formatPaise(pending.outstandingAmount) : "-"}
              </span>
              <span className={styles.pendingMeta}>
                {pending === null
                  ? "Reading this card's unpaid bills…"
                  : pending.pendingBills > 0
                    ? `${pending.pendingBills} bill${pending.pendingBills === 1 ? "" : "s"} · next due ${formatDateOnly(pending.nextDueDate)}`
                    : "No pending bills"}
              </span>
            </div>

            {pending && pending.overdueAmount > 0 && (
              <span className={styles.pendingOverdue}>
                Overdue {formatPaise(pending.overdueAmount)}
              </span>
            )}
          </div>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} data-testid="card-bills-error">
              {error}
            </Alert>
          )}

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
              <CircularProgress size={24} aria-label="Loading bills" />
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

          <p className={styles.helper}>
            A paid bill is recorded as an expense on its payment date, so it appears in that
            month&apos;s expenses.
          </p>
        </DialogContent>

        <DialogActions className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onClose}
            data-testid="card-bills-close"
          >
            Close
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => setBillForm({ open: true, bill: null })}
            disabled={!canHaveBills(card)}
            data-testid="card-bills-add"
          >
            <AddIcon fontSize="small" />
            Add bill
          </button>
        </DialogActions>
      </Dialog>

      <CardBillDialog
        open={billForm.open}
        card={card}
        bill={billForm.bill}
        onClose={() => setBillForm({ open: false, bill: null })}
        onSaved={handleBillSaved}
      />

      <Dialog
        open={pendingDelete !== null}
        onClose={isDeleting ? undefined : () => setPendingDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete bill</DialogTitle>
        <DialogContent>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}
          {pendingDelete && (
            <p className={styles.confirmCopy}>
              Delete the {formatMonthOnly(pendingDelete.month)} bill of{" "}
              {formatPaise(pendingDelete.amount)}? This cannot be undone from here.
            </p>
          )}
        </DialogContent>
        <DialogActions className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => setPendingDelete(null)}
            disabled={isDeleting}
            data-testid="card-bill-delete-cancel"
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => {
              void confirmDelete();
            }}
            disabled={isDeleting}
            data-testid="card-bill-delete-confirm"
          >
            {isDeleting && <CircularProgress size={16} thickness={5} aria-label="Deleting" />}
            Delete
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BillHistoryDialog;
