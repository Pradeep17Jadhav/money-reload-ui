"use client";

import classnames from "classnames";
import { Badge as UirBadge, DataTable, Tooltip } from "uireload";
import type { DataTableColumn, Tone } from "uireload";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import EditOutlinedIcon from "uireload/icons/EditOutlined";

import { IconButton } from "@/components/Elements";
import PhoneCell from "@/components/Records/CompactRows/PhoneCell";
import type { PhoneRole } from "@/components/Records/CompactRows/PhoneCell";
import compact from "@/components/Records/CompactRows/CompactRows.module.css";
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
  /** Where the column goes on a phone. A labelled fact unless it says otherwise. */
  phone?: PhoneRole;
  render: (item: TItem) => React.ReactNode;
};

/**
 * A row action a screen adds beside edit and delete, such as "open in the calculator".
 * Shown only when the screen supplies one, so every other table is drawn as before.
 */
export type RowAction<TItem> = {
  label: string;
  icon: React.ReactNode;
  onClick: (item: TItem) => void;
  /** Names the row for a screen reader, after the label: the loan's title. */
  describe: (item: TItem) => string;
};

const RowActionButton = <TItem,>({ action, item }: { action: RowAction<TItem>; item: TItem }) => (
  <Tooltip label={action.label}>
    <IconButton
      className={styles.iconButton}
      size="sm"
      aria-label={`${action.label}: ${action.describe(item)}`}
      onClick={() => action.onClick(item)}
    >
      {action.icon}
    </IconButton>
  </Tooltip>
);

type Props<TItem> = {
  columns: TableColumn<TItem>[];
  items: TItem[];
  getId: (item: TItem) => string;
  onEdit: (item: TItem) => void;
  onDelete: (item: TItem) => void;
  /** One action for every row, or each row's own. */
  rowAction?: RowAction<TItem> | ((item: TItem) => RowAction<TItem>);
  emptyMessage: string;
  caption: string;
  /** Tints a row, for something that still needs doing. */
  isHighlighted?: (item: TItem) => boolean;
  /** False for a row that is no record yet, so there is nothing to delete. */
  canDelete?: (item: TItem) => boolean;
};

export const Badge = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
}) => (
  <UirBadge
    classNames={{
      mark: classnames(
        styles.badge,
        styles[`badge${tone.charAt(0).toUpperCase()}${tone.slice(1)}`],
      ),
    }}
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
 * On a phone every record is a short row: its name and main figure, then the other columns small.
 */
const RecordTable = <TItem,>({
  columns,
  items,
  getId,
  onEdit,
  onDelete,
  rowAction,
  emptyMessage,
  caption,
  isHighlighted,
  canDelete,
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
      cell: (item) => (
        <PhoneCell role={column.phone}>{column.render(item)}</PhoneCell>
      ),
      header: <PhoneCell role={column.phone}>{column.header}</PhoneCell>,
      textValue: column.header,
      id: column.key,
    })),
    {
      align: "end",
      cell: (item) => (
        <PhoneCell role="actions">
          <div className={styles.actions}>
            {rowAction && (
              <RowActionButton
                action={typeof rowAction === "function" ? rowAction(item) : rowAction}
                item={item}
              />
            )}
            <Tooltip label="Edit">
              <IconButton
                className={styles.iconButton}
                size="sm"
                aria-label={`Edit ${caption} row`}
                onClick={() => onEdit(item)}
              >
                <EditOutlinedIcon size="1.25rem" />
              </IconButton>
            </Tooltip>
            {(canDelete?.(item) ?? true) && (
            <Tooltip label="Delete">
              <IconButton
                className={styles.iconButton}
                size="sm"
                aria-label={`Delete ${caption} row`}
                onClick={() => onDelete(item)}
              >
                <DeleteOutlinedIcon size="1.25rem" />
              </IconButton>
            </Tooltip>
            )}
          </div>
        </PhoneCell>
      ),
      header: "Actions",
      id: "actions",
    },
  ];

  return (
    <DataTable
      className={classnames(styles.table, compact.table)}
      columns={tableColumns}
      data-testid="records-table"
      getRowId={getId}
      getRowProps={(item) => ({
        className: isHighlighted?.(item) ? styles.highlighted : undefined,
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
