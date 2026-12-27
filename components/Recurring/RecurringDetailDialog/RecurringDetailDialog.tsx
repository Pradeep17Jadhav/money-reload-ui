"use client";

import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import type { Fact } from "@/components/Common/FactGrid/FactGrid";
import { formatDateOnly } from "@/helpers/dates";
import { formatFrequency } from "@/sdk/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";
import { amountTextOf, dueTextOf } from "@/components/Recurring/RecurringItemCard/RecurringItemCard";

type Props = {
  item: RecurringItem;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMarkPaid: () => void;
};

/** Everything about one recurring item, with what can be done with it. */
const RecurringDetailDialog = ({ item, busy, error, onClose, onEdit, onDelete, onMarkPaid }: Props) => {
  const facts: Fact[] = [
    { label: "Amount", value: amountTextOf(item) },
    { label: "Frequency", value: formatFrequency(item.frequency) },
    { label: "Next due", value: item.nextDueDate ? formatDateOnly(item.nextDueDate) : "—" },
    { label: "Status", value: dueTextOf(item) },
  ];

  return (
    <AppDialog open onClose={busy ? undefined : onClose} busy={busy} testId="recurring-item-details">
      <DialogTitle>{item.title}</DialogTitle>
      <DialogContent>
        <DialogBanner message={error} />
        <FactGrid facts={facts} size="lg" />
        {item.status !== "active" && <p>This item is {item.status}.</p>}
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" disabled={busy} onClick={onDelete}>
          Delete
        </ActionButton>
        <ActionButton variant="outline" disabled={busy} onClick={onEdit}>
          Edit
        </ActionButton>
        <ActionButton variant="solid" loading={busy} disabled={busy} onClick={onMarkPaid}>
          Mark paid
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default RecurringDetailDialog;
