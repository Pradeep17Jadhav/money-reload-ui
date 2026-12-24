"use client";

import classnames from "classnames";
import { Badge as UirBadge, DataTable } from "uireload";
import type { DataTableColumn, Tone } from "uireload";
import Tooltip from "@mui/material/Tooltip";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutlineOutlined";

import { IconButton } from "@/components/Elements";
import styles from "./RecordTable.module.css";

/** The tones a badge has a colour for. */
export type BadgeTone = Extract<
  Tone,
  "success" | "warning" | "danger" | "neutral"
>;

export type TableColumn<TItem> = {
  key: string;
  header: string;
  /** Right-aligned with tabular figures, for money and other numbers. */
  numeric?: boolean;
  render: (item: TItem) => React.ReactNode;
};

type Props<TItem> = {
  columns: TableColumn<TItem>[];
  items: TItem[];
  getId: (item: TItem) => string;
  onEdit: (item: TItem) => void;
  onDelete: (item: TItem) => void;
  emptyMessage: string;
  caption: string;
};

export const Badge = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
}) => (
  <UirBadge
    classNames={{ mark: classnames(styles.badge, styles[`badge${tone.charAt(0).toUpperCase()}${tone.slice(1)}`]) }}
    content={children}
    tone={tone}
    variant="soft"
  />
);

/**
 * A cell with a primary line and a quieter second line, so a column can carry
 * a reference or an end date without inventing a new table structure.
 */
export const CellStack = ({
  primary,
  secondary,
}: {
  primary: React.ReactNode;
  secondary?: React.ReactNode;
}) => (
  <div className={styles.stack}>
    <span>{primary}</span>
    {secondary ? <span className={styles.subText}>{secondary}</span> : null}
  </div>
);

export const Muted = ({ children }: { children: React.ReactNode }) => (
  <span className={styles.muted}>{children}</span>
);

/**
 * The shared record table. Columns are supplied by each resource, which keeps
 * loans and expenses rendering through the same markup, spacing and actions.
 * On a narrow screen every record becomes a card of its own.
 */
const RecordTable = <TItem,>({
  columns,
  items,
  getId,
  onEdit,
  onDelete,
  emptyMessage,
  caption,
}: Props<TItem>) => {
  if (items.length === 0) {
    return (
      <p className={styles.muted} role="status" data-testid="records-empty">
        {emptyMessage}
      </p>
    );
  }

  const tableColumns: DataTableColumn<TItem>[] = [
    ...columns.map<DataTableColumn<TItem>>((column) => ({
      align: column.numeric ? "end" : undefined,
      cell: column.render,
      header: column.header,
      id: column.key,
    })),
    {
      align: "end",
      cell: (item) => (
        <div className={styles.actions}>
          <Tooltip title="Edit">
            <IconButton
              className={styles.iconButton}
              size="sm"
              aria-label={`Edit ${caption} row`}
              onClick={() => onEdit(item)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              className={styles.iconButton}
              size="sm"
              aria-label={`Delete ${caption} row`}
              onClick={() => onDelete(item)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </div>
      ),
      header: "Actions",
      id: "actions",
    },
  ];

  return (
    <DataTable
      className={styles.table}
      columns={tableColumns}
      data-testid="records-table"
      getRowId={getId}
      getRowProps={(item) => ({
        className: undefined,
        "data-testid": `records-row-${getId(item)}`,
      })}
      label={caption}
      narrowColumns="cards"
      rows={items}
    />
  );
};

export default RecordTable;
export { RecordTable };
