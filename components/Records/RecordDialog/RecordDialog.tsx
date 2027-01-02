import type { ReactNode } from "react";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";

import styles from "./RecordDialog.module.css";

type Props = {
  open: boolean;
  title: string;
  /** Form-level message, or null. */
  banner: string | null;
  isSubmitting: boolean;
  submitLabel: string;
  onClose: () => void;
  onSubmit: () => void;
  /** One more thing that can be done instead of saving. */
  extraAction?: { label: string; onClick: () => void };
  children: ReactNode;
};

/**
 * The modal shell shared by create and edit. Keeping the table visible behind it
 * means the row being edited stays in context.
 */
const RecordDialog = ({
  open,
  title,
  banner,
  isSubmitting,
  submitLabel,
  onClose,
  onSubmit,
  extraAction,
  children,
}: Props) => (
  <AppDialog
      open={open}
      onClose={onClose}
      size="md"
      testId="record-dialog"
      busy={isSubmitting}
    >
      <DialogTitle className={styles.dialogTitle}>{title}</DialogTitle>

      <DialogContent className={styles.dialogBody} data-testid="record-dialog-body">
        <DialogBanner message={banner} />
        {children}
      </DialogContent>

    <DialogActions className={styles.actions}>
      <ActionButton
        variant="outline"
        onClick={onClose}
        disabled={isSubmitting}
        data-testid="record-cancel"
      >
        Cancel
      </ActionButton>
      {extraAction && (
        <ActionButton variant="outline" onClick={extraAction.onClick} disabled={isSubmitting}>
          {extraAction.label}
        </ActionButton>
      )}
      <ActionButton
        type="submit"
        form="record-form"
        variant="solid"
        onClick={onSubmit}
        disabled={isSubmitting}
        data-testid="record-submit"
        loading={isSubmitting}
      >
        {submitLabel}
      </ActionButton>
    </DialogActions>
  </AppDialog>
);

export default RecordDialog;