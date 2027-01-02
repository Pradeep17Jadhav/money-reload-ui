import { useMediaQuery } from "uireload";
import AddButton from "@/components/Common/AddButton/AddButton";
import { IconButton, Pagination, Spinner } from "@/components/Elements";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import RecordTable from "@/components/Records/RecordTable/RecordTable";
import type { RowAction, TableColumn } from "@/components/Records/RecordTable/RecordTable";
import RecordPhoneList from "@/components/Records/RecordPhoneList/RecordPhoneList";
import type { PhoneRecord } from "@/components/Records/RecordPhoneList/RecordPhoneList";
import RecordToolbar from "@/components/Records/RecordToolbar/RecordToolbar";
import type { MultiFilter } from "@/components/Records/RecordToolbar/RecordToolbar";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";
import SummaryTiles from "@/components/Records/SummaryTiles/SummaryTiles";
import type { SummaryTile } from "@/components/Records/SummaryTiles/SummaryTiles";
import RecordForm from "@/components/Records/RecordForm/RecordForm";
import type { DialogPreviewProps } from "@/components/Common/AppDialog/DialogPreview";
import type { FormValues } from "@/types/RecordFormTypes";
import type { RecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import type { RecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useExpandingSheet } from "@/hooks/Common/useExpandingSheet";
import type { SelectOption } from "@/constants/records";
import {
  ConfirmDialog,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";

import styles from "./RecordsPage.module.css";

export type RecordsPageProps<TItem> = {
  title: string;
  subtitle: string;
  addLabel: string;
  /**
   * A second way in, for a screen that has one. Rendered beside the primary action and
   * omitted when absent, so a resource that only offers "add" is left unchanged.
   */
  secondaryAction?: { label: string; onClick: () => void };
  /**
   * Takes over editing one row, instead of the generic dialog.
   *
   * For a record whose fields are not its own — a loan instalment expense carries no amount,
   * because the loan's amortisation owns that. The generic form would offer the field and then
   * have the API refuse it, so the screen is given a say in how a row is edited.
   *
   * Returns `true` if the row was claimed. Anything else falls through to the usual dialog, so
   * a screen can claim only the rows that need it and leave the rest alone.
   */
  onRowEdit?: (item: TItem) => boolean;
  /**
   * Rendered between the toolbar and the table.
   *
   * For a screen's own control over what the table contains — `/investments` switching between
   * one kind of holding and another. Omitted for every other resource, so nothing moves.
   */
  tableHeader?: React.ReactNode;
  /**
   * Rendered between the summary tiles and the list, for what a screen says about the records as a
   * whole: charts, a breakdown. Omitted for every other resource, so nothing moves.
   */
  insights?: React.ReactNode;
  /** Puts `insights` under the list, for a screen where the list comes first. */
  insightsBelow?: boolean;
  /** A row action beside edit and delete, for a screen with one (Loans: open in the calculator). */
  rowAction?: RowAction<TItem> | ((item: TItem) => RowAction<TItem>);
  /** Lists the records as rows on a phone, instead of the narrow table. Its details add the columns. */
  phoneRecord?: (item: TItem) => Omit<PhoneRecord, "details">;
  /**
   * On a phone the title is left out, and the toolbar and the list become a sheet under the
   * summary, which a swipe up lifts over the page, as on Tasks. Tablets and desktops are unchanged.
   */
  phoneSheet?: boolean;
  /** What the head of the create and edit form shows for the values typed so far. */
  formPreview?: (values: FormValues) => DialogPreviewProps;
  /** The Tasks settings, at the end of the create and edit form. */
  formExtra?: React.ReactNode;
  /** Something in `formExtra` is wrong, so it has to be in view. */
  hasFormExtraError?: boolean;
  monthYearFilter?: {
    month: number;
    year: number;
    onMonthChange: (month: number) => void;
    onYearChange: (year: number) => void;
  };
  submitLabel: string;
  editSubmitLabel: string;
  emptyMessage: string;
  /** Used in the table caption and the row action labels. */
  caption: string;
  deleteMessage: string;
  columns: TableColumn<TItem>[];
  /** Rows shown above the records, for what is still to be paid and so is no record yet. */
  pendingItems?: TItem[];
  isHighlighted?: (item: TItem) => boolean;
  canDelete?: (item: TItem) => boolean;
  sortOptions: SelectOption[];
  filters: MultiFilter[];
  summaryTiles: SummaryTile[];
  summaryError: string | null;
  isSummaryLoading: boolean;
  /** True while a screen's own seeded rows are being written, before the list re-reads. */
  isSeeding?: boolean;
  /** An explanation shown when a screen could not seed anything and the month is empty. */
  seedingHint?: string | null;
  collection: RecordCollection<TItem>;
  screen: RecordsScreen<TItem>;
};

/**
 * The shared shape of all four record routes: a guard, a heading, the summary
 * totals, the toolbar, the table and the create/edit dialog.
 *
 * Everything resource-specific arrives as props, so adding a route is a config
 * object rather than a new screen.
 */
const RecordsPage = <TItem,>({
  title,
  subtitle,
  addLabel,
  secondaryAction,
  onRowEdit,
  tableHeader,
  insights,
  insightsBelow = false,
  rowAction,
  phoneRecord,
  phoneSheet = false,
  formPreview,
  formExtra,
  hasFormExtraError,
  monthYearFilter,
  submitLabel,
  editSubmitLabel,
  emptyMessage,
  caption,
  deleteMessage,
  columns,
  pendingItems,
  isHighlighted,
  canDelete,
  sortOptions,
  filters,
  summaryTiles,
  summaryError,
  isSummaryLoading,
  isSeeding = false,
  seedingHint = null,
  collection,
  screen,
}: RecordsPageProps<TItem>) => {
  const { query, meta, isLoading, error, items } = collection;
  // Pending rows lead the first page.
  const rows =
    pendingItems && pendingItems.length > 0 && (query.page ?? 1) === 1
      ? [...pendingItems, ...items]
      : items;
  const {
    mode,
    values,
    banner,
    isSubmitting,
    isDialogOpen,
    isDeleteOpen,
  } = screen;

  const isPhone = useMediaQuery("(max-width: 600px)");
  const isSheet = isPhone && phoneSheet;
  const { slotRef, sheetRef, isFull, toggle } = useExpandingSheet(isSheet);
  // A row the screen claims for itself; every other row falls through to the generic dialog.
  // Returning `false` is how a screen says "not this one".
  const editRow = (item: TItem) => {
    if (!onRowEdit?.(item)) screen.openEdit(item);
  };

  const hasActiveFilters = Boolean(
    query.search ||
    query.from ||
    query.to ||
    filters.some((filter) => query[filter.key as keyof typeof query]),
  );

  const toolbar = (
    <div className={styles.toolbarRow}>
      <RecordToolbar
        query={query}
        sortOptions={sortOptions}
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onChange={collection.updateQuery}
        onReset={collection.resetFilters}
        onAdd={screen.openCreate}
        addLabel={addLabel}
        addInToolbar={!isSheet}
        secondaryAction={secondaryAction}
        monthYearFilter={monthYearFilter}
      />
    </div>
  );

  /*
   * Between the toolbar and the table, because that is where a control over *what the
   * table is showing* belongs: these tabs decide what is in the list at all, unlike the
   * search and sort above, which only narrow it.
   */
  const tableHeaderRow = tableHeader ? (
    <div className={styles.tableHeader}>{tableHeader}</div>
  ) : null;

  const panelBody = (
    <div className={styles.panelBody}>
      {seedingHint && (
        <p
          className={styles.seedingHint}
          role="status"
          data-testid="records-seeding-hint"
        >
          {seedingHint}
        </p>
      )}

      {isSeeding && (
        <div
          className={styles.loading}
          role="status"
          aria-live="polite"
          data-testid="records-seeding"
        >
          <Spinner size={28} label="Adding loan instalments" />
          <span>Adding this month&apos;s loan instalments</span>
        </div>
      )}

      {error && <ErrorBanner testId="records-error">{error}</ErrorBanner>}

      {isLoading ? (
        <LoadingState
          label={`Loading ${caption}`}
          testId="records-loading"
        />
      ) : (
        <div data-testid="records-table-region">
          {phoneRecord && isPhone && rows.length > 0 ? (
            <RecordPhoneList
              items={rows}
              canDelete={canDelete}
              getId={screen.getId}
              label={title}
              testId="records-phone-row"
              onEdit={editRow}
              onDelete={screen.askDelete}
              toRecord={(item) => ({
                ...phoneRecord(item),
                // The first column is the name, which is the title of the details.
                details: columns
                  .slice(1)
                  // The amount leads the details already.
                  .filter(({ header }) => header.toLowerCase() !== "amount")
                  .map((column) => ({ label: column.header, value: column.render(item) }))
                  .filter(({ value }) => value !== "-"),
              })}
            />
          ) : (
            <RecordTable
              columns={columns}
              items={rows}
              isHighlighted={isHighlighted}
              canDelete={canDelete}
              getId={screen.getId}
              onEdit={editRow}
              onDelete={screen.askDelete}
              rowAction={rowAction}
              emptyMessage={emptyMessage}
              caption={caption}
            />
          )}

          {meta && meta.totalPages > 1 && (
            <div className={styles.footer}>
              <span data-testid="records-total">
                {meta.total} record{meta.total === 1 ? "" : "s"}
              </span>
              <Pagination
                pageCount={meta.totalPages}
                page={(query.page ?? 1) - 1}
                onPageChange={(page) => collection.setPage(page + 1)}
                shape="pill"
                showEdges={false}
                size="sm"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <RequireAuth>
      <WorkspacePage title={title} subtitle={subtitle} isTitleHidden={isSheet}>
        {isSheet ? (
          <>
            <div inert={isFull}>
              <SummaryTiles
                tiles={summaryTiles}
                isLoading={isSummaryLoading}
                error={summaryError}
              />
            </div>

            {/* Outside of the sheet, so it stays where it is while the sheet moves, as on Tasks. */}
            <div data-page-actions="">
              <AddButton onClick={screen.openCreate}>{addLabel}</AddButton>
            </div>

            <div className={styles.slot} ref={slotRef}>
              <section
                className={styles.sheet}
                aria-label={caption}
                ref={sheetRef}
                data-full={isFull ? "" : undefined}
                data-testid="records-sheet"
              >
                <div className={styles.sheetHead}>
                  <IconButton
                    size="sm"
                    className={styles.handle}
                    onClick={toggle}
                    aria-label={isFull ? `Show the summary` : `Show the ${caption} list on the full screen`}
                    aria-expanded={isFull}
                  >
                    <span className={styles.grip} />
                  </IconButton>
                </div>
                {toolbar}
                {tableHeaderRow}
                {panelBody}
              </section>
            </div>
          </>
        ) : (
          <>
            <SummaryTiles
              tiles={summaryTiles}
              isLoading={isSummaryLoading}
              error={summaryError}
            />

            {!insightsBelow && insights}

            <section className={styles.panel} aria-label={caption}>
              {toolbar}
              {tableHeaderRow}
              {panelBody}
            </section>

            {insightsBelow && insights}
          </>
        )}
      </WorkspacePage>

      <RecordDialog
        open={isDialogOpen}
        title={mode === "edit" ? `Edit ${caption}` : addLabel}
        banner={banner}
        isSubmitting={isSubmitting}
        submitLabel={mode === "edit" ? editSubmitLabel : submitLabel}
        onClose={screen.close}
        onSubmit={() => {
          void screen.submit();
        }}
      >
        <RecordForm
          screen={screen}
          preview={formPreview?.(values)}
          extra={formExtra}
          extraLabels={["colour", "alerts"]}
          hasExtraError={hasFormExtraError}
        />
      </RecordDialog>

      <ConfirmDialog
        open={isDeleteOpen}
        title={`Delete ${caption}`}
        message={deleteMessage}
        onCancel={screen.closeDelete}
        onConfirm={() => {
          void screen.confirmDelete();
        }}
      />
    </RequireAuth>
  );
};

export default RecordsPage;
