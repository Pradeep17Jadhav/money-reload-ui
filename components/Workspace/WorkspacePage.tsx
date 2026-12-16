import React from "react";
import classnames from "classnames";

import styles from "./Workspace.module.css";

type Props = {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Primary actions, shown to the right of the title (stacked below on phones). */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Rendered as a `main` landmark unless the page already provides one. */
  as?: "main" | "div";
};

/** Header block for a workspace page: left-aligned title, subtitle and actions. */
export const PageHeader = ({
  title,
  subtitle,
  actions,
}: Pick<Props, "title" | "subtitle" | "actions">) => (
  <header className={styles.header}>
    <div className={styles.headerText}>
      <h1 className={styles.title}>{title}</h1>
      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
    </div>
    {actions ? <div className={styles.headerActions}>{actions}</div> : null}
  </header>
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
  as = "main",
}: Props) => {
  const Tag = as;
  return (
    <Tag className={classnames(styles.page, className)}>
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      {children}
    </Tag>
  );
};

export default WorkspacePage;
