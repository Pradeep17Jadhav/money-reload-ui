"use client";

import React from "react";
import classnames from "classnames";
import { Badge, RecordCard as UirRecordCard } from "uireload";
import Tooltip from "@mui/material/Tooltip";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import { IconButton } from "@/components/Elements";
import type { BadgeTone } from "@/components/Records/RecordTable/RecordTable";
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
  <UirRecordCard
    className={classnames(styles.card, className)}
    classNames={{
      footer: styles.cardActions,
      leading: styles.cardLeading,
      subtitle: styles.cardSubtitle,
      title: styles.cardTitle,
    }}
    data-testid={testId}
    footer={
      onEdit || onDelete || extraActions ? (
        <>
          {extraActions}
          {onEdit ? (
            <Tooltip title="Edit">
              <IconButton size="sm" onClick={onEdit} aria-label={`Edit ${noun}`}>
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : null}
          {onDelete ? (
            <Tooltip title="Delete">
              <IconButton
                size="sm"
                tone="danger"
                onClick={onDelete}
                aria-label={`Delete ${noun}`}
              >
                <DeleteOutlineOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : null}
        </>
      ) : undefined
    }
    items={stats?.map((stat) => ({
      id: stat.label,
      label: stat.label,
      value: stat.strong ? (
        <span className={styles.statStrong}>{stat.value}</span>
      ) : (
        stat.value
      ),
    }))}
    leading={leading}
    status={trailing}
    subtitle={subtitle || undefined}
    title={title}
  >
    {children}
  </UirRecordCard>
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
  tone?: BadgeTone;
}) => (
  <Badge
    classNames={{ mark: styles.pill }}
    content={children}
    tone={tone}
    variant="soft"
  />
);
