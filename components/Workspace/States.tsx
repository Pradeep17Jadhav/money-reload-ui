"use client";

import React from "react";
import classnames from "classnames";
import { EmptyState as UirEmptyState } from "uireload";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

import { Spinner } from "@/components/Elements";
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
    <Spinner size={28} label={label} />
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
  <UirEmptyState
    actions={action}
    announce
    className={styles.empty}
    classNames={{
      actions: styles.emptyAction,
      copy: styles.emptyCopy,
      description: styles.emptyMessage,
      icon: styles.emptyIcon,
      title: styles.emptyTitle,
    }}
    data-testid={testId}
    description={message}
    icon={icon ?? <InboxOutlinedIcon />}
    title={title}
    titleAs="p"
  />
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
