"use client";

import type { ReactNode } from "react";
import { ConfirmDialog as UirConfirmDialog } from "uireload";
import { useBackToClose } from "@/hooks/Common/useBackToClose";

type Props = {
  open: boolean;
  title: string;
  message: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Shows a spinner, disables both buttons and keeps the dialog open. */
  busy?: boolean;
  /** Red confirm button for destructive actions (default). */
  destructive?: boolean;
  testId?: string;
};

/**
 * The one confirmation dialog: delete a record, unlink an account, and so on. It stays open
 * after a confirm; the caller closes it when the request is done.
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
}: Props) => {
  useBackToClose(open, busy ? undefined : onCancel);

  return (
    <UirConfirmDialog
      cancelLabel={cancelLabel}
      closeOnBackdropPress
      confirmLabel={confirmLabel}
      data-testid={testId}
      description={message}
      loading={busy}
      onCancel={onCancel}
      onConfirm={onConfirm}
      open={open}
      size="sm"
      title={title}
      tone={destructive ? "danger" : "primary"}
    />
  );
};

export default ConfirmDialog;
