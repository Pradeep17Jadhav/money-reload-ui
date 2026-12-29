"use client";

import type { ReactNode } from "react";
import { List, ListItem, ListItemText } from "uireload";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import EditOutlinedIcon from "uireload/icons/EditOutlined";
import { IconButton } from "@/components/Elements";

import styles from "./EntryList.module.css";

export type Entry = {
  id: string;
  title: ReactNode;
  detail?: ReactNode;
  /** The figure of the row. */
  value: ReactNode;
  /** Names the row for a screen reader: "change of 1 Oct 2026". */
  name: string;
  onEdit: () => void;
  /** Left out for a row that cannot be deleted by itself. */
  onDelete?: () => void;
};

/** Dated entries inside a record, such as the bonuses of a salary, each with its own actions. */
const EntryList = ({ entries, testId }: { entries: Entry[]; testId?: string }) => (
  <List className={styles.list} disablePadding data-testid={testId}>
    {entries.map(({ id, title, detail, value, name, onEdit, onDelete }) => (
      <ListItem key={id} className={styles.row} disablePadding divider>
        <ListItemText primary={title} secondary={detail} />
        <span className={styles.value}>{value}</span>
        <span className={styles.actions}>
          <IconButton size="sm" aria-label={`Edit ${name}`} onClick={onEdit}>
            <EditOutlinedIcon size="1.25rem" />
          </IconButton>
          {onDelete && (
            <IconButton
              size="sm"
              tone="danger"
              aria-label={`Delete ${name}`}
              onClick={onDelete}
            >
              <DeleteOutlinedIcon size="1.25rem" />
            </IconButton>
          )}
        </span>
      </ListItem>
    ))}
  </List>
);

export default EntryList;
