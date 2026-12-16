import React from "react";
import classnames from "classnames";
import CircularProgress from "@mui/material/CircularProgress";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

import styles from "./Workspace.module.css";

type LoadingProps = {
  label?: string;
  testId?: string;
};

/** A centred spinner with a short label, announced politely. */
export const LoadingState = ({ label = "Loading", testId }: LoadingProps) => (
  <div
    className={styles.loading}
    role="status"
    aria-live="polite"
    data-testid={testId}
  >
    <CircularProgress size={28} aria-label={label} />
    <span>{label}</span>
  </div>
);

type EmptyProps = {
  title: string;
  message?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  testId?: string;
};

/** What a list shows when it has nothing in it: a friendly line and a way forward. */
export const EmptyState = ({
  title,
  message,
  icon,
  action,
  testId,
}: EmptyProps) => (
  <div className={styles.empty} role="status" data-testid={testId}>
    <span className={styles.emptyIcon} aria-hidden="true">
      {icon ?? <InboxOutlinedIcon />}
    </span>
    <p className={styles.emptyTitle}>{title}</p>
    {message ? <p className={styles.emptyMessage}>{message}</p> : null}
    {action ? <div className={styles.emptyAction}>{action}</div> : null}
  </div>
);

type BannerProps = {
  children: React.ReactNode;
  className?: string;
  testId?: string;
};

/** An inline error for a failed load or action. */
export const ErrorBanner = ({ children, className, testId }: BannerProps) => (
  <p
    className={classnames(styles.errorBanner, className)}
    role="alert"
    data-testid={testId}
  >
    <ErrorOutlineRoundedIcon fontSize="small" aria-hidden="true" />
    <span>{children}</span>
  </p>
);
