"use client";

import React from "react";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress";
import AppDialog from "@/components/Common/AppDialog/AppDialog";

import styles from "./Workspace.module.css";

type Props = {
  open: boolean;
  title: string;
  message: React.ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Shows a spinner and disables both buttons. */
  busy?: boolean;
  /** Red confirm button for destructive actions (default). */
  destructive?: boolean;
  testId?: string;
};

/**
 * The one confirmation dialog: delete a record, unlink an account, and so on.
 * Keeps the same test ids the per-page dialogs used.
 */
const ConfirmDialog = ({
  open,
  title,
  message,
  onCancel,
  onConfirm,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  busy = false,
  destructive = true,
  testId = "delete-record-dialog",
}: Props) => (
  <AppDialog
    open={open}
    onClose={busy ? undefined : onCancel}
    size="xs"
    testId={testId}
    busy={busy}
  >
    <DialogTitle>{title}</DialogTitle>
    <DialogContent data-testid="delete-confirm-body">
      <p className={styles.confirmMessage}>{message}</p>
    </DialogContent>
    <DialogActions className={styles.confirmActions}>
      <button
        type="button"
        className={styles.secondaryButton}
        onClick={onCancel}
        disabled={busy}
        data-testid="delete-cancel"
      >
        {cancelLabel}
      </button>
      <button
        type="button"
        className={destructive ? styles.dangerButton : styles.primaryButton}
        onClick={onConfirm}
        disabled={busy}
        data-testid="delete-confirm"
      >
        {busy ? (
          <CircularProgress size={16} color="inherit" aria-hidden="true" />
        ) : null}
        {confirmLabel}
      </button>
    </DialogActions>
  </AppDialog>
);

export default ConfirmDialog;
