"use client";

import Alert from "@mui/material/Alert";

import styles from "./DialogBanner.module.css";

type Props = {
  message: string | null | undefined;
  testId?: string;
  severity?: "error" | "warning";
};

/**
 * The form-level message slot every dialog shares. Nothing is rendered when
 * there is no message, so the dialog does not reserve empty alert space.
 */
const DialogBanner = ({ message, testId, severity = "error" }: Props) => {
  if (!message) {
    return null;
  }

  return (
    <Alert severity={severity} className={styles.banner} data-testid={testId}>
      {message}
    </Alert>
  );
};

export default DialogBanner;
