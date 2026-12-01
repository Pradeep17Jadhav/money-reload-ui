"use client";

import { useMemo } from "react";
import RecordsPage from "@/components/Records/RecordsPage/RecordsPage";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import {
  createInvestment,
  deleteInvestment,
  listInvestments,
  updateInvestment,
} from "@/services/finance/records";
import type { Investment } from "@/types/FinanceTypes";
import { InvestmentType } from "@/types/FinanceTypes";
import {
  INVESTMENT_FIELDS,
  INVESTMENT_FILTERS,
  INVESTMENT_SORT_OPTIONS,
  investmentColumns,
} from "@/components/Investments/InvestmentsConfig";
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";

const FDPage = () => {
  const baseQuery = useMemo(() => ({ type: [InvestmentType.FD] }), []);
  const collection = useRecordCollection<Investment>({ list: listInvestments, remove: deleteInvestment, baseQuery, cacheKey: "fd" });
  const screen = useRecordsScreen<Investment>({
    fields: INVESTMENT_FIELDS,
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
