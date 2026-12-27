import type { ReactNode } from "react";
import { formatDateOnly } from "@/helpers/dates";
import { formatPaise, formatPercent } from "@/helpers/money";
import { CellStack } from "@/components/Records/RecordTable/RecordTable";
import type { TableColumn } from "@/components/Records/RecordTable/RecordTable";
import {
  COMPOUNDING_OPTIONS,
  INVESTMENT_STATUS_OPTIONS,
  INVESTMENT_TYPE_OPTIONS,
  labelForEnumValue,
} from "@/constants/investments";
import { INVESTMENT_SORTS } from "@/constants/investments";
import { sortOptions } from "@/constants/records";
import type { MultiFilter } from "@/components/Records/RecordToolbar/RecordToolbar";
import type { SummaryTile } from "@/components/Records/SummaryTiles/SummaryTiles";
import type { FieldConfig } from "@/types/RecordFormTypes";
import type { Investment } from "@/types/FinanceTypes";
import {
  isFixedReturn,
  projectInvestment,
  FIXED_RETURN_TYPES,
  RECURRING_TYPES,
} from "@/components/Investments/helpers/investmentProjection";
import type { InvestmentProjection } from "@/components/Investments/helpers/investmentProjection";
import { MAX_DAYS, MAX_MONTHS, MAX_YEARS } from "@/components/Investments/helpers/tenureSync";
import { InvestmentType } from "@/types/FinanceTypes";

/** Everything the API's investment vocabulary contains, split by what each group needs. */
const ALL_TYPES: InvestmentType[] = Object.values(InvestmentType);

/** Funded by a single amount. Everything that is not recurring. */
const ONE_TIME_TYPES = ALL_TYPES.filter((type) => !RECURRING_TYPES.includes(type));

/** Worth what the market says, so no rate and no term can value them. */
const MARKET_LINKED_TYPES = ALL_TYPES.filter((type) => !FIXED_RETURN_TYPES.includes(type));

/**
 * Fixed-return types with a term to run.
 *
 * A savings balance is the exception: it has no maturity, so asking for a term would invent
 * an end date the user never mentioned.
 */
const TERM_TYPES = FIXED_RETURN_TYPES.filter((type) => type !== InvestmentType.SAVINGS);

/** `0` through `max`, as the string values a dropdown can carry. */
const countOptions = (max: number): { value: string; label: string }[] =>
  Array.from({ length: max + 1 }, (_, index) => ({
    value: String(index),
    label: String(index),
  }));

const BANK_LINKED_TYPES: InvestmentType[] = [InvestmentType.FD, InvestmentType.RD];
const INSTITUTION_TYPES: InvestmentType[] = ALL_TYPES.filter((t) => !BANK_LINKED_TYPES.includes(t));

export const buildInvestmentFields = (
  bankAccountOptions: { value: string; label: string }[] = [],
  bankOptionIcon?: (value: string) => ReactNode
): FieldConfig[] => [
  {
    kind: "text",
    name: "title",
    label: "title",
    required: true,
    minLength: 1,
    maxLength: 150,
  },
  {
    kind: "select",
    name: "bankId",
    label: "bank account",
    options: bankAccountOptions,
    ...(bankOptionIcon ? { optionIcon: bankOptionIcon } : {}),
    visibleWhen: { name: "type", equals: BANK_LINKED_TYPES },
  },
  {
    kind: "select",
    name: "type",
    label: "type",
    required: true,
    options: INVESTMENT_TYPE_OPTIONS,
  },
  { kind: "text", name: "reference", isExtra: true, label: "account / folio number", maxLength: 60 },
  {
    kind: "date",
    name: "startDate",
    label: "start date",
    required: true,
    rowGroup: "dates",
  },
  {
    kind: "date",
    name: "endDate",
    label: "end date",
    visibleWhen: { name: "type", equals: TERM_TYPES },
    formOnly: true,
    enabledWhen: { name: "startDate" },
    rowGroup: "dates",
  },
  {
    kind: "money",
    name: "amount",
    label: "amount",
    required: true,
    visibleWhen: { name: "type", equals: ONE_TIME_TYPES },
    rowGroup: "amountRate",
  },
  {
    kind: "money",
    name: "monthlyAmount",
    label: "monthly amount",
    required: true,
    visibleWhen: { name: "type", equals: RECURRING_TYPES },
    rowGroup: "amountRate",
  },
  {
    kind: "percent",
    name: "rate",
    label: "rate of return",
    required: true,
    visibleWhen: { name: "type", equals: FIXED_RETURN_TYPES },
    rowGroup: "amountRate",
  },
  {
    kind: "money",
    name: "currentValue",
    label: "current value",
    required: true,
    visibleWhen: { name: "type", equals: MARKET_LINKED_TYPES },
  },
  {
    kind: "select",
    name: "tenureYears",
    label: "years",
    options: countOptions(MAX_YEARS),
    numeric: true,
    required: true,
    rowGroup: "tenure",
    visibleWhen: { name: "type", equals: TERM_TYPES },
  },
  {
    kind: "select",
    name: "tenureMonths",
    label: "months",
    options: countOptions(MAX_MONTHS),
    numeric: true,
    required: true,
    rowGroup: "tenure",
    visibleWhen: { name: "type", equals: TERM_TYPES },
  },
  {
    kind: "select",
    name: "tenureDays",
    label: "days",
    options: countOptions(MAX_DAYS),
    numeric: true,
    required: true,
    rowGroup: "tenure",
    visibleWhen: { name: "type", equals: TERM_TYPES },
  },
  {
    kind: "select",
    name: "compoundingsPerYear", isExtra: true,
    label: "compounding frequency",
    options: COMPOUNDING_OPTIONS,
    numeric: true,
    visibleWhen: { name: "type", equals: FIXED_RETURN_TYPES },
    rowGroup: "compounding",
  },
  { kind: "select", name: "status", isExtra: true, label: "status", options: INVESTMENT_STATUS_OPTIONS, rowGroup: "compounding" },
  {
    kind: "percent",
    name: "stepUpPercent",
    label: "annual step-up",
    visibleWhen: { name: "type", equals: [InvestmentType.SIP] },
  },
  {
    kind: "text",
    name: "institution",
    label: "institution",
    maxLength: 120,
    visibleWhen: { name: "type", equals: INSTITUTION_TYPES },
  },
  { kind: "text", name: "notes", isExtra: true, label: "notes", maxLength: 2000, multiline: true },
];

export const INVESTMENT_FIELDS: FieldConfig[] = buildInvestmentFields();

/**
 * The columns, given a way to read an investment's figures and, optionally, the single type on
 * screen.
 */
export const investmentColumns = (
  projectionFor: (investment: Investment) => InvestmentProjection | null,
  type: InvestmentType | null = null
): TableColumn<Investment>[] => {
  const columns: TableColumn<Investment>[] = [
    {
      key: "title",
      header: "Holding",
      render: (investment) => (
        <CellStack
          primary={investment.title}
          secondary={
            type === null ? investment.institution ?? labelForEnumValue(investment.type) : investment.institution ?? undefined
          }
        />
      ),
    },
  ];

  if (type === null) {
    columns.push({
      key: "type",
      header: "Type",
      render: (investment) => labelForEnumValue(investment.type),
    });
  }

  if (type !== null && RECURRING_TYPES.includes(type)) {
    columns.push({
      key: "monthly",
      header: "Monthly",
      numeric: true,
      render: (investment) =>
        investment.monthlyAmount === null ? "-" : formatPaise(investment.monthlyAmount),
    });
  }

  columns.push({
    key: "invested",
    header: type !== null && RECURRING_TYPES.includes(type) ? "Total paid" : "Invested",
    numeric: true,
    render: (investment) => {
      const projection = projectionFor(investment);
      if (projection) {
        return formatPaise(projection.invested);
      }
      return investment.amount === null ? "-" : formatPaise(investment.amount);
    },
  });

  if (type === null || isFixedReturn(type)) {
    columns.push({
      key: "rate",
      header: "Rate",
      numeric: true,
      render: (investment) => (investment.rate === null ? "-" : formatPercent(investment.rate)),
    });
  }

  if (type === InvestmentType.SIP) {
    columns.push({
      key: "stepUp",
      header: "Step-up",
      numeric: true,
      render: (investment) =>
        investment.stepUpPercent === null || investment.stepUpPercent === 0
          ? "-"
          : formatPercent(investment.stepUpPercent),
    });
  }

  columns.push({
    key: "value",
    header: "Worth now",
    numeric: true,
    render: (investment) => {
      const projection = projectionFor(investment);
      return projection ? formatPaise(projection.currentValue) : "-";
    },
  });

  columns.push({
    key: "maturity",
    header: "Maturity value",
    numeric: true,
    render: (investment) => {
      const projection = projectionFor(investment);
      return projection ? formatPaise(projection.maturityValue) : "-";
    },
  });

  if (type === null || (isFixedReturn(type) && type !== InvestmentType.SAVINGS)) {
    columns.push({
      key: "dates",
      header: "Started",
      render: (investment) => {
        const projection = projectionFor(investment);
        return (
          <CellStack
            primary={formatDateOnly(investment.startDate)}
            secondary={projection?.maturityDate ? `ends ${dateLabel(projection.maturityDate)}` : undefined}
          />
        );
      },
    });
  }

  return columns;
};

const dateLabel = (iso: string): string => {
  const [year, monthNumber, day] = iso.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = names[Number(monthNumber) - 1];
  return month && day ? `${day} ${month} ${year}` : iso;
};

export const INVESTMENT_FILTERS: MultiFilter[] = [
  { key: "type", label: "Type", options: INVESTMENT_TYPE_OPTIONS },
  { key: "status", label: "Status", options: INVESTMENT_STATUS_OPTIONS },
];

export const INVESTMENT_SORT_OPTIONS = sortOptions(INVESTMENT_SORTS);

export type InvestmentTotals = {
  totalInvested: number;
  totalCurrentValue: number;
  totalProfit: number;
  unresolved: number;
  recordCount: number;
  typesPresent: InvestmentType[];
  isLoading: boolean;
};

const EMPTY_TOTALS: InvestmentTotals = {
  totalInvested: 0,
  totalCurrentValue: 0,
  totalProfit: 0,
  unresolved: 0,
  recordCount: 0,
  typesPresent: [],
  isLoading: false,
};

export const investmentSummaryTiles = (totals: InvestmentTotals): SummaryTile[] => {
  const tiles: SummaryTile[] = [
    { label: "Invested", value: formatPaise(totals.totalInvested) },
    { label: "Worth now", value: formatPaise(totals.totalCurrentValue) },
    { label: "Profit", value: formatPaise(totals.totalProfit), subValue: "across every holding" },
    {
      label: "Holdings",
      value: String(totals.recordCount),
      subValue: totals.unresolved > 0 ? `${totals.unresolved} could not be worked out` : undefined,
    },
  ];

  if (totals.unresolved > 0) {
    tiles.push({
      label: "Incomplete",
      value: String(totals.unresolved),
      subValue: "missing an amount or a value",
    });
  }

  return tiles;
};

export { EMPTY_TOTALS, projectInvestment };
