"use client";

import type { ReactNode } from "react";
import classnames from "classnames";
import { useMediaQuery } from "uireload";
import { Dialog } from "@/components/Elements";

import styles from "./AppDialog.module.css";

type Props = {
  open: boolean;
  /** Left out while the dialog may not be dismissed. */
  onClose?: () => void;
  children: ReactNode;
  /**
   * Widest the dialog gets. A form that would scroll on a laptop takes `md` or `lg`, and lays its
   * fields out with `columns` or `thirds` of `DialogForm.module.css`.
   */
  size?: "xs" | "sm" | "md" | "lg";
  testId?: string;
  /** True while a request is in flight: the dialog can no longer be dismissed. */
  busy?: boolean;
  /**
   * Fills the screen on phones, which is the default. Turned off for a short question, such as
   * a confirmation, that should leave the page behind it in view.
   */
  fullScreen?: boolean;
  /** A close button in the header, for a dialog whose footer does not dismiss it. */
  showCloseButton?: boolean;
  /** The heading as text, which keeps the header close button; a `DialogTitle` child would hide it. */
  title?: string;
};

/**
 * One presentation layer for every dialog in the app.
 *
 * Callers keep their own DialogTitle / DialogContent / DialogActions markup, so
 * form behaviour and testids do not change. What is shared is the surface, the
 * mobile sizing and the scrim.
 */
const AppDialog = ({
  open,
  onClose,
  children,
  size = "sm",
  testId,
  busy = false,
  fullScreen = true,
  showCloseButton = false,
  title,
}: Props) => {
  const isSmallScreen = useMediaQuery("(max-width: 600px)");
  const isFullScreen = fullScreen && isSmallScreen;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size={size}
      fullScreen={isFullScreen}
      showCloseButton={showCloseButton}
      title={title}
      className={classnames(styles.surface, {
        [styles.fullScreen]: isFullScreen,
        [styles.compact]: size === "md" || size === "lg",
      })}
      aria-busy={busy || undefined}
      data-testid={testId}
    >
      {children}
    </Dialog>
  );
};

export default AppDialog;
