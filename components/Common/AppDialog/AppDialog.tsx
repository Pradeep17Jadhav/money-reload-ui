"use client";

import type { ReactNode } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import Dialog from "@mui/material/Dialog";
import type { DialogProps } from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

import styles from "./AppDialog.module.css";

type Props = {
  open: boolean;
  onClose?: DialogProps["onClose"];
  children: ReactNode;
  /** MUI breakpoint width. `md` is reserved for the bill history table. */
  size?: "xs" | "sm" | "md";
  scroll?: DialogProps["scroll"];
  testId?: string;
  /** True while a request is in flight: the dialog can no longer be dismissed. */
  busy?: boolean;
  /** Render as a full-screen dialog (mobile-friendly). */
  fullScreen?: boolean;
};

/**
 * One presentation layer for every dialog in the app.
 *
 * Callers keep their own DialogTitle / DialogContent / DialogActions markup, so
 * form behaviour and testids do not change. What is shared is the surface, the
 * mobile sizing, the scrim and the explicit close affordance.
 */
const AppDialog = ({
  open,
  onClose,
  children,
  size = "sm",
  scroll,
  testId,
  busy = false,
  fullScreen = false,
}: Props) => {
  const isSmallScreen = useMediaQuery("(max-width: 768px)");
  const isFullScreen = fullScreen && isSmallScreen;
  return (
  <Dialog
    open={open}
    onClose={onClose}
    fullScreen={isFullScreen}
    fullWidth
    sx={
      isFullScreen
        ? {
            ...(dialogSx as Record<string, unknown>),
            "& .MuiDialog-paper": {
              ...((dialogSx as Record<string, unknown>)["& .MuiDialog-paper"] as Record<string, unknown>),
              borderRadius: 0,
              margin: 0,
              maxHeight: "100dvh",
            },
            "& .MuiDialog-container": {
              padding: 0,
            },
            "@media (max-width: 600px)": {
              "& .MuiDialog-paper": {
                borderRadius: 0,
                maxWidth: "100%",
                maxHeight: "100dvh",
              },
            },
          }
        : dialogSx
    }
    maxWidth={size}
    scroll={scroll}
    slotProps={{ paper: { "aria-busy": busy || undefined } }}
    data-testid={testId}
  >
    {onClose && !busy ? (
      <IconButton
        aria-label="Close"
        size="small"
        onClick={() => onClose({}, "backdropClick")}
        className={styles.close}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    ) : null}
    {children}
  </Dialog>
  );
};

/** Theme-aware surface, scrim and small-screen geometry in one place. */
export const dialogSx: DialogProps["sx"] = {
  "& .MuiDialog-paper": {
    position: "relative",
    backgroundColor: "var(--surface-raised)",
    backgroundImage: "none",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-lg)",
    boxShadow: "var(--shadow-spread)",
    maxHeight: "calc(100dvh - var(--space-6))",
  },
  "& .MuiDialogTitle-root": {
    paddingRight: "calc(var(--space-7) + var(--space-3))",
    fontWeight: 600,
    letterSpacing: "-0.01em",
  },
  "& .MuiDialogContent-root": {
    paddingTop: "var(--space-1) !important",
  },
  "& .MuiDialogActions-root": {
    gap: "var(--space-3)",
  },
  "& .MuiBackdrop-root": {
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    backdropFilter: "blur(2px)",
  },
  "@media (max-width: 600px)": {
    "& .MuiDialog-container": {
      padding: "var(--space-2)",
    },
    "& .MuiDialog-paper": {
      width: "100%",
      maxWidth: "100%",
      maxHeight: "100%",
      borderRadius: "var(--radius-md)",
    },
  },
};

export default AppDialog;
