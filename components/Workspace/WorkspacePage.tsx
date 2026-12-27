"use client";

import React from "react";
import classnames from "classnames";
import { PageHeader as UirPageHeader } from "uireload";

import styles from "./Workspace.module.css";

type Props = {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Primary actions, shown to the right of the title (stacked below on phones). */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Keeps the title for screen readers only. The page then places its actions itself. */
  isTitleHidden?: boolean;
  /** Rendered as a `main` landmark unless the page already provides one. */
  as?: "main" | "div";
};

/** Header block for a workspace page: left-aligned title, subtitle and actions. */
export const PageHeader = ({
  title,
  subtitle,
  actions,
}: Pick<Props, "title" | "subtitle" | "actions">) => (
  <UirPageHeader
    actions={
      actions ? (
        <div className={styles.headerActions} data-page-actions="">
          {actions}
        </div>
      ) : undefined
    }
    className={styles.header}
    classNames={{
      actions: styles.headerEnd,
      copy: styles.headerText,
      description: styles.subtitle,
      main: styles.headerMain,
      title: styles.title,
    }}
    description={subtitle || undefined}
    title={title}
  />
);

/**
 * The frame shared by every signed-in page, so spacing, width and the header
 * treatment are defined once.
 */
const WorkspacePage = ({
  title,
  subtitle,
  actions,
  children,
  className,
  isTitleHidden = false,
  as = "main",
}: Props) => {
  const Tag = as;
  return (
    <Tag className={classnames(styles.page, className)}>
      {isTitleHidden ? (
        <h1 className={styles.srOnly}>{title}</h1>
      ) : (
        <PageHeader title={title} subtitle={subtitle} actions={actions} />
      )}
      {children}
    </Tag>
  );
};

export default WorkspacePage;
