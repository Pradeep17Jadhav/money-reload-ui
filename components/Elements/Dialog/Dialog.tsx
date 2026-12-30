"use client";

import type { ReactNode } from "react";
import classnames from "classnames";
import { Dialog as UirDialog } from "uireload";
import { useBackToClose } from "@/hooks/Common/useBackToClose";

import styles from "./Dialog.module.css";

type Props = {
  open: boolean;
  /** Left out while the dialog may not be dismissed. */
  onClose?: () => void;
  size?: "xs" | "sm" | "md" | "lg";
  fullScreen?: boolean;
  /** Shows a close button in the header, for a dialog that has no footer to dismiss it from. */
  showCloseButton?: boolean;
  /** The heading, as text. A `DialogTitle` child suppresses the header close button, so use this instead. */
  title?: string;
  /** Names a dialog that has no `DialogTitle`. */
  label?: string;
  className?: string;
  "aria-busy"?: boolean;
  "data-testid"?: string;
  children: ReactNode;
};

/** The bare modal surface. Screens use `AppDialog`, which adds the app's sizing on phones. */
const Dialog = ({
  className,
  onClose,
  size = "sm",
  ...props
}: Props) => {
  useBackToClose(props.open, onClose);

  return (
    <UirDialog
      {...props}
      className={classnames(styles.root, styles[size], className)}
      classNames={{
        backdrop: styles.backdrop,
        content: styles.content,
      }}
      fullWidth
      initialFocus="container"
      maxWidth={size}
      onClose={() => onClose?.()}
    />
  );
};

export { DialogActions, DialogContent, DialogTitle } from "uireload";
export default Dialog;
