"use client";

import { useCallback, useState } from "react";
import AddIcon from "uireload/icons/Add";
import BankIcon from "uireload/icons/BankOutlined";
import { ActionButton, DialogActions, DialogContent, DialogTitle, Spinner } from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import LoanPaymentDialog from "@/components/Loans/LoanPaymentDialog/LoanPaymentDialog";
import { CellStack, RecordTable } from "@/components/Records/RecordTable/RecordTable";
import type { TableColumn } from "@/components/Records/RecordTable/RecordTable";
import { ConfirmDialog } from "@/components/Workspace";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { paymentLabel } from "@/helpers/paymentAccounts";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { deleteExpense, listLoanPayments } from "@/services/finance/records";
import type { AuthedRequest } from "@/services/finance/records";
import type { Expense, Loan } from "@/types/FinanceTypes";

type Props = {
  /** The loan without fixed instalments to show, or `null` while closed. */
  loan: Loan | null;
  reloadToken: number;
  onClose: () => void;
  /** Called after any payment change, so the page re-reads its rows and totals. */
  onChanged: () => void;
};

const COLUMNS: TableColumn<Expense>[] = [
  {
    key: "date",
    header: "Paid on",
    render: (payment) => (
      <CellStack
        primary={formatDateOnly(payment.date)}
        secondary={payment.loanDueDate ? `For ${formatDateOnly(payment.loanDueDate)}` : undefined}
      />
    ),
  },
  {
    key: "amount",
    header: "Amount",
    numeric: true,
    render: (payment) => formatPaise(payment.amount ?? 0),
  },
  {
    key: "principal",
    header: "Principal",
    numeric: true,
    render: (payment) => formatPaise((payment.amount ?? 0) - (payment.interestAmount ?? 0)),
  },
  {
    key: "interest",
    header: "Interest",
    numeric: true,
    render: (payment) => (payment.interestAmount ? formatPaise(payment.interestAmount) : "-"),
  },
  {
    key: "paidBy",
    header: "Paid by",
    render: (payment) => paymentLabel(payment.paymentMode, payment.upiApp),
  },
];

/** One loan's payments, kept and shown the way a card's bills are. */
const LoanPaymentsDialog = ({ loan, reloadToken, onClose, onChanged }: Props) => {
  const { authorisedRequest } = useAuth();
  const loanId = loan?.id ?? null;
  const load = useCallback(
    (request: AuthedRequest) => listLoanPayments(request, loanId ?? ""),
    [loanId],
  );
  const { data, error, isLoading } = useCachedRequest(
    loanId ? `loans.payments::${loanId}` : null,
    load,
    reloadToken,
  );
  const payments = data ?? [];

  /** `true` adds a payment; a payment edits that one. */
  const [form, setForm] = useState<Expense | boolean>(false);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!loan) return null;

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteExpense(authorisedRequest, pendingDelete.id);
      setPendingDelete(null);
      onChanged();
    } catch (thrown) {
      setDeleteError(getAuthErrorCopy(thrown).banner);
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AppDialog open onClose={onClose} size="md" testId="loan-payments-dialog">
        <DialogTitle>{loan.title}</DialogTitle>
        <DialogContent>
          <DialogPreview
            testId="loan-payments-summary"
            isApart
            icon={<BankIcon size="1.5rem" aria-hidden="true" />}
            title="Principal left"
            subtitle={loan.lender}
            amount={formatPaise(loan.outstandingPrincipal ?? loan.principal ?? 0)}
            facts={[
              { label: "Principal paid", value: formatPaise(loan.principalPaid ?? 0) },
              { label: "Interest paid", value: formatPaise(loan.interestPaid ?? 0) },
            ]}
          />
          <DialogBanner message={deleteError ?? (error ? "The payments could not be read." : null)} />
          {isLoading && !data ? (
            <Spinner size={24} label="Loading payments" />
          ) : (
            <RecordTable
              columns={COLUMNS}
              items={payments}
              getId={(payment) => payment.id}
              onEdit={setForm}
              onDelete={setPendingDelete}
              emptyMessage="No payments recorded for this loan yet."
              caption="loan payment"
            />
          )}
        </DialogContent>
        <DialogActions>
          <ActionButton variant="outline" onClick={onClose}>
            Close
          </ActionButton>
          <ActionButton variant="solid" startIcon={<AddIcon />} onClick={() => setForm(true)}>
            Add payment
          </ActionButton>
        </DialogActions>
      </AppDialog>

      {form !== false && (
        <LoanPaymentDialog
          loan={loan}
          payment={form === true ? undefined : form}
          onClose={() => setForm(false)}
          onPaid={() => {
            setForm(false);
            onChanged();
          }}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete payment"
        message={
          pendingDelete
            ? `Delete the payment of ${formatPaise(pendingDelete.amount ?? 0)} on ${formatDateOnly(pendingDelete.date)}? It is also removed from your expenses.`
            : ""
        }
        busy={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
};

export default LoanPaymentsDialog;
