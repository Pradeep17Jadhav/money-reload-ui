"use client";

import type { ReactNode } from "react";
import { ActionButton, DialogActions, DialogContent } from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import type { RecordStat } from "@/components/Workspace/RecordCard";
import { useBackToClose } from "@/hooks/Common/useBackToClose";

import styles from "./RecordDetailDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Its picture and main figure, as in its row. */
  icon: ReactNode;
  amount?: ReactNode;
  subtitle: ReactNode;
  stats: RecordStat[];
  onEdit: () => void;
  /** Left out for a row that has nothing to delete. */
  onDelete?: () => void;
};

/**
 * Every figure of one record, full screen on a phone. Its picture and figure lead, the rest are
 * two in a row, and Edit and Delete stay pinned at the bottom.
 */
const RecordDetailDialog = ({ open, onClose, title, icon, amount, subtitle, stats, onEdit, onDelete }: Props) => {
  useBackToClose(open, onClose);

  return (
    <AppDialog open={open} onClose={onClose} testId="record-detail-dialog" showCloseButton title={title}>
      <DialogContent className={styles.content}>
        <DialogPreview icon={icon} title={subtitle} amount={amount} />
        <FactGrid facts={stats} className={styles.facts} />
      </DialogContent>
      <DialogActions className={styles.footer}>
        {onDelete && (
        <ActionButton variant="outline" onClick={onDelete} tone="danger" data-testid="record-detail-delete">
          Delete
        </ActionButton>
        )}
        <ActionButton variant="solid" onClick={onEdit} data-testid="record-detail-edit">
          Edit
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default RecordDetailDialog;
