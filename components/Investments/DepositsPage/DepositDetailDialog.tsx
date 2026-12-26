"use client";

import type { ReactNode } from "react";
import { ActionButton, DialogContent, DialogTitle } from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import type { RecordStat } from "@/components/Workspace/RecordCard";
import { useBackToClose } from "@/hooks/Common/useBackToClose";

import styles from "./DepositDetailDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: ReactNode;
  stats: RecordStat[];
  onEdit: () => void;
  onDelete: () => void;
};

/** Every figure of one deposit, full screen on a phone, with its edit and delete actions. */
const DepositDetailDialog = ({ open, onClose, title, subtitle, stats, onEdit, onDelete }: Props) => {
  useBackToClose(open, onClose);

  return (
    <AppDialog open={open} onClose={onClose} testId="deposit-detail-dialog" showCloseButton>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <p className={styles.subtitle}>{subtitle}</p>
        <dl className={styles.list}>
          {stats.map((stat) => (
            <div className={styles.row} key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.actions}>
          <ActionButton variant="outline" onClick={onDelete} tone="danger" data-testid="deposit-detail-delete">
            Delete
          </ActionButton>
          <ActionButton variant="solid" onClick={onEdit} data-testid="deposit-detail-edit">
            Edit
          </ActionButton>
        </div>
      </DialogContent>
    </AppDialog>
  );
};

export default DepositDetailDialog;
