"use client";

import classnames from "classnames";
import { Alert } from "uireload";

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

  const isWarning = severity === "warning";

  return (
    <Alert
      role="alert"
      tone={isWarning ? "warning" : "danger"}
      className={classnames(styles.banner, { [styles.warning]: isWarning })}
      classNames={{ icon: styles.icon }}
      data-testid={testId}
    >
      {message}
    </Alert>
  );
};

export default DialogBanner;
