"use client";

import { useMemo } from "react";
import RecordsPage from "@/components/Records/RecordsPage/RecordsPage";
import AppShell from "@/components/Navigation/AppShell/AppShell";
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
import { InvestmentType } from "@/types/FinanceTypes";
import {
  buildInvestmentFields,
  INVESTMENT_FILTERS,
  INVESTMENT_SORT_OPTIONS,
  investmentColumns,
} from "@/components/Investments/InvestmentsConfig";
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";
import BankLogo from "@/components/Cards/BankLogo";

const RDPage = () => {
  const baseQuery = useMemo(() => ({ type: [InvestmentType.RD] }), []);
  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) => listBanks(req, { limit: 100 }));
  const bankOptions = useMemo(
    () => bankAccounts.map((b) => ({ value: b.id, label: `${b.name} •••• ${b.accountLast4}` })),
    [bankAccounts]
  );
  const bankNameById = useMemo(() => new Map(bankAccounts.map((b) => [b.id, b.name])), [bankAccounts]);
  const fields = useMemo(
    () =>
      buildInvestmentFields(bankOptions, (value) => (
        <BankLogo bankName={bankNameById.get(value) ?? ""} size={18} />
      )),
    [bankOptions, bankNameById]
  );

  const collection = useRecordCollection<Investment>({
    list: listInvestments,
    remove: deleteInvestment,
    baseQuery,
    cacheKey: "rd",
  });
  const screen = useRecordsScreen<Investment>({
    fields,
    createDefaults: { type: InvestmentType.RD, status: "active" },
    recordToValues: (investment) => investment as unknown as Record<string, unknown>,
    getId: (investment) => investment.id,
    create: createInvestment,
    update: updateInvestment,
    remove: deleteInvestment,
    onMutated: collection.refetch,
  });

  return (
    <AppShell>
      <RecordsPage
        title="Recurring Deposits"
        subtitle="Recurring deposits you hold."
        addLabel="Add recurring deposit"
        submitLabel="add recurring deposit"
        editSubmitLabel="save changes"
        emptyMessage="No recurring deposits yet."
        caption="recurring deposit"
        deleteMessage="This recurring deposit will be removed."
        columns={investmentColumns((investment) => projectInvestment(investment), InvestmentType.RD)}
        sortOptions={INVESTMENT_SORT_OPTIONS}
        filters={INVESTMENT_FILTERS}
        summaryTiles={[]}
        summaryError={null}
        isSummaryLoading={false}
        collection={collection}
        screen={screen}
      />
    </AppShell>
  );
};

export default RDPage;
