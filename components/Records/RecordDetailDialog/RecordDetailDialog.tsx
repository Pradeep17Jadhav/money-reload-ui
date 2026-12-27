"use client";

import type { ReactNode } from "react";
import { ActionButton, DialogActions, DialogContent } from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import type { RecordStat } from "@/components/Workspace/RecordCard";
import { useBackToClose } from "@/hooks/Common/useBackToClose";

import styles from "./RecordDetailDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: ReactNode;
  stats: RecordStat[];
  onEdit: () => void;
  onDelete: () => void;
};

/**
 * Every figure of one record, full screen on a phone. Each figure sits under its label, and
 * Edit and Delete stay pinned at the bottom.
 */
const RecordDetailDialog = ({ open, onClose, title, subtitle, stats, onEdit, onDelete }: Props) => {
  useBackToClose(open, onClose);

  return (
    <AppDialog open={open} onClose={onClose} testId="record-detail-dialog" showCloseButton title={title}>
      <DialogContent className={styles.content}>
        <p className={styles.subtitle}>{subtitle}</p>
        <dl className={styles.list}>
          {stats.map((stat) => (
            <div className={styles.row} key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
      <DialogActions className={styles.footer}>
        <ActionButton variant="outline" onClick={onDelete} tone="danger" data-testid="record-detail-delete">
          Delete
        </ActionButton>
        <ActionButton variant="solid" onClick={onEdit} data-testid="record-detail-edit">
          Edit
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default RecordDetailDialog;
