"use client";

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { useMediaQuery } from "uireload";
import PiggyBankOutlinedIcon from "uireload/icons/PiggyBankOutlined";
import DepositDetailDialog from "@/components/Investments/DepositsPage/DepositDetailDialog";
import DepositPhoneCard from "@/components/Investments/DepositsPage/DepositPhoneCard";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";
import { FieldGroup } from "@/components/Records/Field/Field";
import SummaryTiles from "@/components/Records/SummaryTiles/SummaryTiles";
import type { SummaryTile } from "@/components/Records/SummaryTiles/SummaryTiles";
import AddButton from "@/components/Common/AddButton/AddButton";
import BankLogo from "@/components/Cards/BankLogo";
import TenurePie, {
  tenureProgress,
} from "@/components/Investments/TenurePie/TenurePie";
import {
  CardGrid,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  RecordCard,
  StatusPill,
  WorkspacePage,
} from "@/components/Workspace";
import type { RecordStat } from "@/components/Workspace";
import DueSettingsSection, { DueSettingsNotice } from "@/components/Dues/DueSettingsSection";
import { useDueSettings } from "@/hooks/Finance/useDueSettings";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import {
  createInvestment,
  deleteInvestment,
  listBanks,
  listInvestments,
  updateInvestment,
} from "@/services/finance/records";
import type { Bank, Investment } from "@/types/FinanceTypes";
import { CompoundingFrequency, InvestmentType } from "@/types/FinanceTypes";
import { buildInvestmentFields } from "@/components/Investments/InvestmentsConfig";
import {
  deriveInvestmentEditValues,
  syncTerminateOnChange,
} from "@/components/Investments/helpers/tenureSync";
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";
import { formatDateOnly } from "@/helpers/dates";
import { formatPaise, formatPercent } from "@/helpers/money";
import styles from "./DepositsPage.module.css";

type DepositKind = "fd" | "rd";

type Projection = ReturnType<typeof projectInvestment>;

type KindConfig = {
  type: InvestmentType;
  title: string;
  subtitle: string;
  /** Singular, lower case: "fixed deposit". */
  noun: string;
  stats: (item: Investment, projection: Projection) => RecordStat[];
};

const dash = "-";

/** The figures a deposit card shows on a phone. Everything else is in the detail dialog. */
const PHONE_FIGURES = ["Invested", "Total paid", "Rate", "Maturity"];

const CONFIG: Record<DepositKind, KindConfig> = {
  fd: {
    type: InvestmentType.FD,
    title: "Fixed Deposits",
    subtitle:
      "Every fixed deposit you hold, what it is worth today and when it matures.",
    noun: "fixed deposit",
    stats: (item, projection) => [
      {
        label: "Invested",
        value: item.amount !== null ? formatPaise(item.amount) : dash,
        strong: true,
      },
      {
        label: "Rate",
        value: item.rate !== null ? formatPercent(item.rate) : dash,
        strong: true,
      },
      {
        label: "Worth now",
        value: projection ? formatPaise(projection.currentValue) : dash,
        strong: true,
      },
      {
        label: "Maturity",
        value: projection ? formatPaise(projection.maturityValue) : dash,
        strong: true,
      },
      { label: "Start", value: formatDateOnly(item.startDate) },
      {
        label: "Matures",
        value: projection?.maturityDate
          ? formatDateOnly(projection.maturityDate)
          : dash,
      },
    ],
  },
  rd: {
    type: InvestmentType.RD,
    title: "Recurring Deposits",
    subtitle:
      "Your recurring deposits, how much you have paid in and what they will return.",
    noun: "recurring deposit",
    stats: (item, projection) => [
      {
        label: "Monthly",
        value:
          item.monthlyAmount !== null ? formatPaise(item.monthlyAmount) : dash,
        strong: true,
      },
      {
        label: "Total paid",
        value: projection ? formatPaise(projection.invested) : dash,
        strong: true,
      },
      {
        label: "Rate",
        value: item.rate !== null ? formatPercent(item.rate) : dash,
        strong: true,
      },
      {
        label: "Worth now",
        value: projection ? formatPaise(projection.currentValue) : dash,
        strong: true,
      },
      {
        label: "Maturity",
        value: projection ? formatPaise(projection.maturityValue) : dash,
        strong: true,
      },
      {
        label: "Matures",
        value: projection?.maturityDate
          ? formatDateOnly(projection.maturityDate)
          : dash,
      },
    ],
  },
};

const today = () => dayjs().format("YYYY-MM-DD");

const capitalise = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/**
 * The fixed- and recurring-deposit screens. They differ only in the investment
 * type and the figures on each card, so both are this one component.
 */
const DepositsPage = ({ kind }: { kind: DepositKind }) => {
  const config = CONFIG[kind];
  const baseQuery = useMemo(() => ({ type: [config.type] }), [config.type]);
  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) =>
    listBanks(req, { limit: 100 }),
  );
  const bankById = useMemo(
    () => new Map(bankAccounts.map((b) => [b.id, b])),
    [bankAccounts],
  );
  const bankOptions = useMemo(
    () =>
      bankAccounts.map((b) => ({
        value: b.id,
        label: `${b.name} •••• ${b.accountLast4}`,
      })),
    [bankAccounts],
  );
  const fields = useMemo(
    () =>
      buildInvestmentFields(bankOptions, (value) => (
        <BankLogo bankName={bankById.get(value)?.name ?? ""} size={18} />
      )),
    [bankOptions, bankById],
  );

  const collection = useRecordCollection<Investment>({
    list: listInvestments,
    remove: deleteInvestment,
    baseQuery,
    cacheKey: kind,
  });
  const dues = useDueSettings("investment");
  const screen = useRecordsScreen<Investment>({
    linked: dues,
    fields,
    createDefaults: {
      type: config.type,
      status: "active",
      startDate: today(),
      compoundingsPerYear: String(CompoundingFrequency.QUARTERLY),
    },
    recordToValues: (investment) =>
      investment as unknown as Record<string, unknown>,
    // The API stores the term, not the end date: derive the end date when editing, and keep
    // the end date and the years/months/days in step as either one is changed.
    deriveEditValues: deriveInvestmentEditValues,
    applyChange: syncTerminateOnChange,
    getId: (investment) => investment.id,
    create: createInvestment,
    update: updateInvestment,
    remove: deleteInvestment,
    onMutated: collection.refetch,
  });

  const {
    mode,
    values,
    visibleFields,
    errors,
    banner,
    isSubmitting,
    isDialogOpen,
    isDeleteOpen,
  } = screen;

  const rows = useMemo(
    () =>
      [...collection.items]
        .sort((a, b) => (b.startDate || "").localeCompare(a.startDate || ""))
        .map((item) => ({ item, projection: projectInvestment(item) })),
    [collection.items],
  );

  /** Totals across the active deposits, all in integer paise. */
  const isPhone = useMediaQuery("(max-width: 600px)");
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = rows.find(({ item }) => item.id === detailId) ?? null;

  const tiles = useMemo<SummaryTile[]>(() => {
    const active = rows.filter(({ item }) => item.status === "active");
    if (active.length === 0) return [];
    const sum = (pick: (projection: NonNullable<Projection>) => number) =>
      active.reduce(
        (total, { projection }) => total + (projection ? pick(projection) : 0),
        0,
      );
    return [
      {
        label: "Active",
        value: String(active.length),
        subValue: `of ${rows.length} ${config.noun}s`,
        hideOnPhone: true,
      },
      {
        label: "Invested so far",
        value: formatPaise(sum((p) => p.invested)),
        phoneCaption: `Worth today ${formatPaise(sum((p) => p.currentValue))}`,
      },
      {
        label: "Worth today",
        value: formatPaise(sum((p) => p.currentValue)),
        hideOnPhone: true,
      },
      { label: "At maturity", value: formatPaise(sum((p) => p.maturityValue)) },
    ];
  }, [rows, config.noun]);

  const addLabel = `Add ${config.noun}`;

  return (
    <RequireAuth>
      <WorkspacePage
        title={config.title}
        subtitle={config.subtitle}
        actions={<AddButton onClick={screen.openCreate}>{addLabel}</AddButton>}
      >
        {collection.error && <ErrorBanner>{collection.error}</ErrorBanner>}

        {!collection.isLoading && (
          <SummaryTiles tiles={tiles} isLoading={false} error={null} />
        )}

        {collection.isLoading ? (
          <LoadingState label={`Loading ${config.noun}s`} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<PiggyBankOutlinedIcon size="1.5rem" />}
            title={`No ${config.noun}s yet.`}
            message="Add one to see its value today and at maturity."
            action={
              <AddButton onClick={screen.openCreate}>{addLabel}</AddButton>
            }
          />
        ) : (
          <CardGrid>
            {rows.map(({ item, projection }) => {
              const bank = item.bankId ? bankById.get(item.bankId) : undefined;
              const progress = tenureProgress(
                item.startDate,
                projection?.maturityDate,
              );
              if (isPhone) {
                const stats = config.stats(item, projection);
                const subtitle = bank
                  ? `${bank.name} •••• ${bank.accountLast4}`
                  : item.institution || "No bank linked";
                return (
                  <DepositPhoneCard
                    key={item.id}
                    testId={`${kind}-card`}
                    title={item.title}
                    subtitle={subtitle}
                    leading={
                      <BankLogo
                        bankName={bank?.name ?? item.institution ?? ""}
                        size={28}
                      />
                    }
                    trailing={
                      <>
                        {item.status !== "active" && (
                          <StatusPill>{item.status}</StatusPill>
                        )}
                        <TenurePie percent={progress} />
                      </>
                    }
                    figures={stats
                      .filter((s) => PHONE_FIGURES.includes(s.label))
                      .map((s) => ({ label: s.label, value: s.value }))}
                    onOpen={() => setDetailId(item.id)}
                  />
                );
              }
              return (
                <RecordCard
                  key={item.id}
                  className={styles.card}
                  testId={`${kind}-card`}
                  noun={config.noun}
                  leading={
                    <BankLogo
                      bankName={bank?.name ?? item.institution ?? ""}
                      size={28}
                    />
                  }
                  title={item.title}
                  subtitle={
                    bank
                      ? `${bank.name} •••• ${bank.accountLast4}`
                      : item.institution || "No bank linked"
                  }
                  trailing={
                    <>
                      {item.status !== "active" && (
                        <StatusPill>{item.status}</StatusPill>
                      )}
                      <TenurePie percent={progress} />
                    </>
                  }
                  stats={config.stats(item, projection)}
                  onEdit={() => screen.openEdit(item)}
                  onDelete={() => screen.askDelete(item)}
                />
              );
            })}
          </CardGrid>
        )}
      </WorkspacePage>

      {detail && (
        <DepositDetailDialog
          open
          onClose={() => setDetailId(null)}
          title={detail.item.title}
          subtitle={
            detail.item.institution ||
            bankById.get(detail.item.bankId ?? "")?.name ||
            "No bank linked"
          }
          stats={config.stats(detail.item, detail.projection)}
          onEdit={() => {
            setDetailId(null);
            screen.openEdit(detail.item);
          }}
          onDelete={() => {
            setDetailId(null);
            screen.askDelete(detail.item);
          }}
        />
      )}

      <RecordDialog
        open={isDialogOpen}
        title={
          mode === "edit"
            ? `Edit ${config.noun}`
            : capitalise(addLabel.toLowerCase())
        }
        banner={banner}
        isSubmitting={isSubmitting}
        submitLabel={mode === "edit" ? "save changes" : addLabel.toLowerCase()}
        onClose={screen.close}
        onSubmit={() => {
          void screen.submit();
        }}
      >
        <form
          id="record-form"
          onSubmit={(e) => {
            e.preventDefault();
            void screen.submit();
          }}
        >
          <FieldGroup
            fields={visibleFields}
            values={values}
            errors={errors}
            onChange={screen.handleChange}
            onBlur={screen.handleBlur}
          />
          <DueSettingsSection form={dues} isEvent={kind === "fd"} disabled={isSubmitting} />
        </form>
      </RecordDialog>

      <DueSettingsNotice form={dues} />

      <ConfirmDialog
        open={isDeleteOpen}
        title={`Delete ${config.noun}`}
        message={`This ${config.noun} will be removed.`}
        onCancel={screen.closeDelete}
        onConfirm={() => {
          void screen.confirmDelete();
        }}
      />
    </RequireAuth>
  );
};

export default DepositsPage;
