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

const FDPage = () => {
  const baseQuery = useMemo(() => ({ type: [InvestmentType.FD] }), []);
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
    cacheKey: "fd",
  });
  const screen = useRecordsScreen<Investment>({
    fields,
    createDefaults: { type: InvestmentType.FD, status: "active" },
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
        title="Fixed Deposits"
        subtitle="Fixed deposits you hold."
        addLabel="Add fixed deposit"
        submitLabel="add fixed deposit"
        editSubmitLabel="save changes"
        emptyMessage="No fixed deposits yet."
        caption="fixed deposit"
        deleteMessage="This fixed deposit will be removed."
        columns={investmentColumns((investment) => projectInvestment(investment), InvestmentType.FD)}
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

export default FDPage;
