import { useCallback, useId, useState } from "react";
import AddIcon from "uireload/icons/Add";
import FilterListIcon from "uireload/icons/FilterList";
import { MonthPicker } from "uireload";
import {
  ActionButton,
  IconButton,
  Popover,
  SelectField,
  TextField,
} from "@/components/Elements";
import type { SelectOption } from "@/constants/records";
import { SEARCH_MAX_LENGTH } from "@/constants/records";
import type { ListQuery } from "@/types/FinanceTypes";

import styles from "./RecordToolbar.module.css";

export type MultiFilter = {
  /** Key on `ListQuery`, sent as a repeated query parameter. */
  key: string;
  label: string;
  options: SelectOption[];
};

type Props = {
  query: ListQuery;
  sortOptions: SelectOption[];
  filters: MultiFilter[];
  hasActiveFilters: boolean;
  onChange: (updater: (current: ListQuery) => ListQuery) => void;
  onReset: () => void;
  onAdd: () => void;
  addLabel: string;
  /**
   * A second action beside the primary one, for screens with a second way in.
   *
   * Rendered as a secondary button rather than a second primary: two equally-weighted
   * primary actions on a toolbar make it ambiguous which one the user is meant to press.
   * Omitted entirely for a resource that has no second way in.
   */
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  /**
   * Optional month/year picker rendered beside the filter button.
   *
   * Used by screens that are scoped to a single calendar month, such as income and expenses,
   * so the list, its totals and its summary all describe the same month.
   */
  monthYearFilter?: {
    month: number;
    year: number;
    onMonthChange: (month: number) => void;
    onYearChange: (year: number) => void;
    /** One month picker with a calendar popup, in place of the month and year selects. */
    picker?: boolean;
  };
};

/**
 * One action for the screen, and a popover holding every control that changes what the list is.
 *
 * **Everything that narrows or reorders the list is behind the filter button**, search and date
 * range and sort included. What is left on the toolbar is only the thing the toolbar is
 * actually for — the way to add something — so the row reads as one action rather than as a
 * control panel that happens to have a button at the end of it.
 *
 * Changing any control still returns to page one.
 */
const RecordToolbar = ({
  query,
  sortOptions,
  filters,
  hasActiveFilters,
  onChange,
  onReset,
  onAdd,
  addLabel,
  secondaryAction,
  monthYearFilter,
}: Props) => {
  const MONTH_NAMES = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 7 }, (_, index) => currentYear - 5 + index);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterButton, setFilterButton] = useState<HTMLButtonElement | null>(null);
  const filterPanelId = useId();

  /**
   * How many of those controls are currently narrowing the list.
   *
   * Not a nicety. With them all hidden behind a closed popover, this count and the button's
   * filled state are the only things telling the user that what they are looking at is a subset
   * rather than everything they have. Sort is deliberately excluded: reordering a list does not
   * change how much of it there is, and counting it would claim the list is narrowed when it is
   * not.
   */
  const activeFilterCount =
    (query.search ? 1 : 0) +
    (query.from || query.to ? 1 : 0) +
    filters.filter((filter) => {
      const value = query[filter.key as keyof ListQuery];

      return Array.isArray(value) && value.length > 0;
    }).length;

  const handleSearch = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const search = event.target.value;
      onChange((current) => ({ ...current, search: search || undefined }));
    },
    [onChange]
  );

  const handleDate = useCallback(
    (key: "from" | "to") => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      onChange((current) => ({ ...current, [key]: value || undefined }));
    },
    [onChange]
  );

  const handleSort = useCallback(
    (sort: string) => {
      onChange((current) => ({ ...current, sort: sort || undefined }));
    },
    [onChange]
  );

  const handleMulti = useCallback(
    (key: string) => (selected: string[]) => {
      // Repeatable filters are sent as repeated keys; an empty selection is omitted entirely
      // rather than sent as an empty value.
      onChange((current) => ({ ...current, [key]: selected.length ? selected : undefined }));
    },
    [onChange]
  );

  return (
    <div className={styles.toolbar} data-testid="records-toolbar">
      {/*
       * At the extreme left, as the way into everything that shapes the list.
       *
       * Hidden entirely on a resource with no controls at all, rather than opening an empty
       * panel — a search box alone still counts as something to put behind it.
       */}
      <IconButton
        ref={setFilterButton}
        className={
          activeFilterCount > 0 ? styles.filterButtonActive : styles.filterButton
        }
        onClick={() => setIsFilterOpen((open) => !open)}
        aria-expanded={isFilterOpen}
        aria-controls={filterPanelId}
        aria-label={
          activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : "Filters"
        }
        data-testid="records-filter-toggle"
      >
        <FilterListIcon />
        {activeFilterCount > 0 && (
          <span className={styles.filterCount} data-testid="records-filter-count">
            {activeFilterCount}
          </span>
        )}
      </IconButton>

      {monthYearFilter?.picker && (
        <div className={styles.monthYearGroup}>
          <MonthPicker
            size="sm"
            value={`${monthYearFilter.year}-${String(monthYearFilter.month).padStart(2, "0")}`}
            onValueChange={(value) => {
              if (!value) return;
              const [year, month] = value.split("-");
              monthYearFilter.onMonthChange(Number(month));
              monthYearFilter.onYearChange(Number(year));
            }}
            classNames={{ root: styles.monthPicker }}
            format="MMMM YYYY"
            min="2000-01"
            max="2100-12"
          />
        </div>
      )}

      {monthYearFilter && !monthYearFilter.picker && (
        <div className={styles.monthYearGroup}>
          <SelectField
            value={String(monthYearFilter.month)}
            onValueChange={(month) =>
              monthYearFilter.onMonthChange(Number(month))
            }
            className={styles.monthSelect}
            aria-label="Month"
            options={MONTH_NAMES.map((name, index) => ({
              value: String(index + 1),
              label: name,
            }))}
          />
          <SelectField
            value={String(monthYearFilter.year)}
            onValueChange={(year) => monthYearFilter.onYearChange(Number(year))}
            className={styles.yearSelect}
            aria-label="Year"
            options={yearOptions.map((year) => ({
              value: String(year),
              label: String(year),
            }))}
          />
        </div>
      )}

      {/* Opens right below the button, which sits at the left edge, so the panel has room. */}
      <Popover
        id={filterPanelId}
        open={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        anchorEl={filterButton}
        align="start"
        label="Filters"
        className={styles.popover}
      >
        <div className={styles.popoverHeader}>
          <span className={styles.popoverTitle}>
            {activeFilterCount > 0
              ? `${activeFilterCount} narrowing the list`
              : "Showing everything"}
          </span>
        </div>

        <div className={styles.popoverBody}>
          {/* Plain labels above the controls, like the rest of the toolbar once carried. */}
          <div className={styles.popoverControl}>
            <label className={styles.label} htmlFor="filter-search">
              Search
            </label>
            <TextField
              id="filter-search"
              fullWidth
              placeholder="Search records"
              value={query.search ?? ""}
              onChange={handleSearch}
              maxLength={SEARCH_MAX_LENGTH}
            />
          </div>

          <div className={styles.popoverDates}>
            <div className={styles.popoverControl}>
              <label className={styles.label} htmlFor="filter-from">
                From
              </label>
              <TextField
                id="filter-from"
                fullWidth
                type="date"
                value={query.from ?? ""}
                onChange={handleDate("from")}
              />
            </div>

            <div className={styles.popoverControl}>
              <label className={styles.label} htmlFor="filter-to">
                To
              </label>
              <TextField
                id="filter-to"
                fullWidth
                type="date"
                value={query.to ?? ""}
                onChange={handleDate("to")}
              />
            </div>
          </div>

          <div className={styles.popoverControl}>
            <label className={styles.label} htmlFor="filter-sort">
              Sort by
            </label>
            <SelectField
              id="filter-sort"
              fullWidth
              value={query.sort ?? ""}
              onValueChange={handleSort}
              options={[{ value: "", label: "Default" }, ...sortOptions]}
            />
          </div>

          {filters.map((filter) => (
            <div className={styles.popoverControl} key={filter.key}>
              <label className={styles.label} htmlFor={`filter-${filter.key}`}>
                {filter.label}
              </label>
              <SelectField
                id={`filter-${filter.key}`}
                fullWidth
                multiple
                placeholder=""
                value={(query[filter.key as keyof ListQuery] as string[] | undefined) ?? []}
                onValueChange={handleMulti(filter.key)}
                renderValue={(options) =>
                  options.map((option) => option.label).join(", ")
                }
                menuMaxHeight={320}
                options={filter.options}
              />
            </div>
          ))}
        </div>

        {/*
         * At the bottom, on a divider, where a reset belongs once everything above it is
         * scrolled past. Left on the toolbar it would have been the only thing there, which is
         * a poor advertisement for a control that is usually not needed.
         */}
        <div className={styles.popoverFooter}>
          <ActionButton
            size="sm"
            onClick={onReset}
            disabled={!hasActiveFilters}
            data-testid="records-clear-filters"
          >
            Clear filters
          </ActionButton>
        </div>
      </Popover>

      <div className={styles.spacer} />

      <div className={styles.actions}>
        {secondaryAction && (
          <ActionButton
            variant="outline"
            onClick={secondaryAction.onClick}
            data-testid="records-secondary-action"
          >
            {secondaryAction.label}
          </ActionButton>
        )}
        <ActionButton
          variant="solid"
          onClick={onAdd}
          data-testid="records-add"
          data-floating-add=""
          startIcon={<AddIcon />}
        >
          <span>{addLabel}</span>
        </ActionButton>
      </div>
    </div>
  );
};

export default RecordToolbar;