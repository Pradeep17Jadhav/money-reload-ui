import React from "react";
import classnames from "classnames";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import styles from "./Workspace.module.css";

export type RecordStat = {
  label: string;
  value: React.ReactNode;
  /** Emphasise the figure (bold, larger). */
  strong?: boolean;
};

type Props = {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** A logo or avatar before the title. */
  leading?: React.ReactNode;
  /** Badges, a progress ring… shown at the top right. */
  trailing?: React.ReactNode;
  stats?: RecordStat[];
  children?: React.ReactNode;
  /** Name used in the edit/delete button labels, e.g. "fixed deposit". */
  noun?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  /** Extra buttons beside edit and delete. */
  extraActions?: React.ReactNode;
  testId?: string;
  className?: string;
};

/** The card every card-style list in the workspace uses. */
const RecordCard = ({
  title,
  subtitle,
  leading,
  trailing,
  stats,
  children,
  noun = "item",
  onEdit,
  onDelete,
  extraActions,
  testId,
  className,
}: Props) => (
  <article className={classnames(styles.card, className)} data-testid={testId}>
    <div className={styles.cardHead}>
      <div className={styles.cardIdentity}>
        {leading ? <span className={styles.cardLeading}>{leading}</span> : null}
        <div className={styles.cardTitles}>
          <h3 className={styles.cardTitle}>{title}</h3>
          {subtitle ? (
            <div className={styles.cardSubtitle}>{subtitle}</div>
          ) : null}
        </div>
      </div>
      {trailing ? <div className={styles.cardTrailing}>{trailing}</div> : null}
    </div>

    {stats && stats.length > 0 ? (
      <dl className={styles.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <dt>{stat.label}</dt>
            <dd className={classnames({ [styles.statStrong]: stat.strong })}>
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    ) : null}

    {children}

    {onEdit || onDelete || extraActions ? (
      <div className={styles.cardActions}>
        {extraActions}
        {onEdit ? (
          <Tooltip title="Edit">
            <IconButton
              size="small"
              onClick={onEdit}
              aria-label={`Edit ${noun}`}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : null}
        {onDelete ? (
          <Tooltip title="Delete">
            <IconButton
              size="small"
              color="error"
              onClick={onDelete}
              aria-label={`Delete ${noun}`}
            >
              <DeleteOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : null}
      </div>
    ) : null}
  </article>
);

export default RecordCard;

/** The responsive grid that card lists sit in. */
export const CardGrid = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => <div className={classnames(styles.cardGrid, className)}>{children}</div>;

/** A small pill for a status such as "closed" or "paused". */
export const StatusPill = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "error";
}) => (
  <span className={classnames(styles.pill, styles[`pill_${tone}`])}>
    {children}
  </span>
);
