"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CalculatorOutlinedIcon from "uireload/icons/CalculatorOutlined";
import { loanPreview } from "@/components/Records/recordPreviews";
import RecordsPage from "@/components/Records/RecordsPage/RecordsPage";
import ImportLoanDialog from "@/components/Loans/ImportLoanDialog/ImportLoanDialog";
import DueSettingsSection, { DueSettingsNotice } from "@/components/Dues/DueSettingsSection";
import { useDueSettings } from "@/hooks/Finance/useDueSettings";
import { useRecordCollection } from "@/hooks/Finance/useRecordCollection";
import { useRecordsScreen } from "@/hooks/Finance/useRecordsScreen";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { createLoan, deleteLoan, listBanks, listLoans, updateLoan } from "@/services/finance/records";
import type { Bank, Loan } from "@/types/FinanceTypes";
import type { CrossFieldRule, FormValues } from "@/types/RecordFormTypes";
import {
  buildLoanFields,
  LOAN_FILTERS,
  LOAN_SORT_OPTIONS,
  loanColumns,
  loanSummaryTiles,
} from "@/components/Loans/LoansConfig";
import BankLogo from "@/components/Cards/BankLogo";
import { useImportedLoanFigures } from "@/components/Loans/useImportedLoanFigures";
import { useLoanTotals } from "@/components/Loans/useLoanTotals";
import LoanPaymentsDialog from "@/components/Loans/LoanPaymentsDialog/LoanPaymentsDialog";
import ReceiptLongOutlinedIcon from "uireload/icons/ReceiptLongOutlined";
import LoanInsights from "@/components/Loans/LoanInsights/LoanInsights";
import { isImportedLoan } from "@/components/Loans/useImportedLoanFigures";
import { scenarioFromLoan } from "@/components/Loans/helpers/loanScenario";
import { downloadLoanAmortisation } from "@/components/Loans/helpers/loanPdf";
import { useCurrency } from "@/contexts/currency";

/** The calculator a loan opens in. The loan is named by its id in the query, and by nothing else. */
const CALCULATOR_PATH = "/loan-emi-calculator";

/** `endDate` must be strictly after `startDate`. Checked before the request. */
const LOAN_RULES: CrossFieldRule[] = [
  {
    fields: ["endDate", "endDate"],
    isValid: (values) => values.isFlexible === true || Boolean(values.endDate),
    message: "end date is required.",
    attachTo: "endDate",
  },
  {
    fields: ["paymentFrequency", "paymentStartDate"],
    isValid: (values) => Boolean(values.paymentFrequency) || !values.paymentStartDate,
    message: "Choose how often you pay.",
    attachTo: "paymentFrequency",
  },
  {
    fields: ["paymentFrequency", "paymentStartDate"],
    isValid: (values) => Boolean(values.paymentStartDate) || !values.paymentFrequency,
    message: "Choose the first payment date.",
    attachTo: "paymentStartDate",
  },
  {
    fields: ["startDate", "endDate"],
    isValid: (values) => {
      const start = String(values.startDate ?? "");
      const end = String(values.endDate ?? "");

      if (!start || !end) {
        return true;
      }

      return end > start;
    },
    message: "End date must be after the start date.",
    attachTo: "endDate",
  },
];

const LoansPage = () => {
  const collection = useRecordCollection<Loan>({
    list: listLoans,
    remove: deleteLoan,
    cacheKey: "loans",
  });

  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) => listBanks(req, { limit: 100 }));
  const bankById = useMemo(() => new Map(bankAccounts.map((b) => [b.id, b])), [bankAccounts]);
  const bankOptions = useMemo(
    () => bankAccounts.map((b) => ({ value: b.id, label: `${b.name} •••• ${b.accountLast4}` })),
    [bankAccounts]
  );
  const fields = useMemo(
    () => buildLoanFields(bankOptions, (value) => <BankLogo bankName={bankById.get(value)?.name ?? ""} size={18} />),
    [bankOptions, bankById]
  );

  const withLender = useCallback(
    (payload: Record<string, unknown>) => {
      // An edit sends only what changed: without a new account there is no lender to send.
      const bank = typeof payload.bankId === "string" ? bankById.get(payload.bankId) : undefined;
      return bank ? { ...payload, lender: bank.name } : payload;
    },
    [bankById]
  );

  const dues = useDueSettings("loan_emi");
  const screen = useRecordsScreen<Loan>({
    linked: dues,
    fields,
    crossFieldRules: LOAN_RULES,
    recordToValues: (loan) => loan as unknown as Record<string, unknown>,
    applyChange: ({ name, value, current }): FormValues => {
      if (name === "bankId" && typeof value === "string") {
        const bank = bankById.get(value);
        return { lender: bank?.name ?? current.lender };
      }
      // A patch, never `current`: that still holds the old value of the field being typed in.
      return {};
    },
    getId: (loan) => loan.id,
    create: (req, payload) => createLoan(req, withLender(payload) as Parameters<typeof createLoan>[1]),
    update: (req, id, payload) => updateLoan(req, id, withLender(payload) as Parameters<typeof updateLoan>[2]),
    remove: deleteLoan,
    onMutated: collection.refetch,
  });

  /*
   * Imported loans carry no figures of their own, so every one of them has to be resolved
   * against its calculation before the table can be drawn. All of them at once, in one
   * request — resolving them per row would put a round trip between the user and the
   * figures they came to read.
   */
  const { figuresFor, calculationFor, isResolving } = useImportedLoanFigures(
    collection.items,
    collection.reloadToken
  );

  const router = useRouter();
  const { formatAmount } = useCurrency();

  /*
   * The scenario a loan's schedule is read from. An imported loan has only its saved calculation,
   * so when that is unreadable it has nothing to print; a loan recorded by hand prints its terms.
   */
  const scenarioOf = useCallback(
    (loan: Loan) => (isImportedLoan(loan) ? calculationFor(loan) : scenarioFromLoan(loan)),
    [calculationFor]
  );

  const downloadPdf = useCallback(
    async (loan: Loan) => {
      const scenario = scenarioOf(loan);

      if (scenario === null) {
        throw new Error("This loan has no schedule to print.");
      }

      await downloadLoanAmortisation(scenario, loan.title, formatAmount);
    },
    [formatAmount, scenarioOf]
  );

  // Opens the loan in the loan calculator, which reads the loan itself. Only the id travels in the
  // address: a principal or a rate in a URL would end up in history and in shared links.
  const openInCalculator = useCallback(
    (loan: Loan) => {
      router.push(`${CALCULATOR_PATH}?loan=${encodeURIComponent(loan.id)}`);
    },
    [router]
  );

  // A second, unfiltered read: the tiles total every loan, not just the page on screen, and
  // a total over one page of twenty would read as the whole picture.
  const totals = useLoanTotals(collection.reloadToken);

  const [loanDialog, setLoanDialog] = useState<{
    isOpen: boolean;
    loan: Loan | null;
  }>({ isOpen: false, loan: null });

  /** The flexible loan whose payments are open. */
  const [paymentsLoanId, setPaymentsLoanId] = useState<string | null>(null);

  const openImport = useCallback(() => setLoanDialog({ isOpen: true, loan: null }), []);
  const closeImport = useCallback(() => setLoanDialog({ isOpen: false, loan: null }), []);

  /*
   * An imported loan opens the import dialog rather than the generic edit form, because it
   * stores no principal, rate, end date or EMI — the generic form would show a row of empty
   * boxes for the fields that matter and offer to set the ones the API refuses on a linked
   * loan. A recorded loan owns every one of its fields, so it keeps the generic form.
   */
  const onRowEdit = useCallback((loan: Loan) => {
    if (typeof loan.loanCalculationId !== "string" || loan.loanCalculationId.length === 0) {
      return false;
    }

    setLoanDialog({ isOpen: true, loan });

    return true;
  }, []);

  return (
    <>
      <RecordsPage
        title="Loans"
        subtitle="Every loan you hold, with what you pay each month."
        addLabel="Add loan"
        secondaryAction={{ label: "Import loan", onClick: openImport }}
        submitLabel="add loan"
        editSubmitLabel="save changes"
        emptyMessage="No loans yet. Add your first one to start tracking what you owe."
        caption="loan"
        deleteMessage="This loan will be removed from your records and from every total. It cannot be undone from here."
        columns={loanColumns(figuresFor)}
        sortOptions={LOAN_SORT_OPTIONS}
        filters={LOAN_FILTERS}
        summaryTiles={loanSummaryTiles(totals, isResolving)}
        summaryError={totals.error}
        isSummaryLoading={totals.isLoading}
        collection={collection}
        screen={screen}
        onRowEdit={onRowEdit}
        insightsBelow
        // A loan without fixed instalments has no schedule for the calculator, but has payments.
        rowAction={(loan) =>
          loan.isFlexible
            ? {
                label: "Payments",
                icon: <ReceiptLongOutlinedIcon size="1.25rem" />,
                onClick: () => setPaymentsLoanId(loan.id),
                describe: (item) => item.title,
              }
            : {
                label: "Open in calculator",
                icon: <CalculatorOutlinedIcon size="1.25rem" />,
                onClick: openInCalculator,
                describe: (item) => item.title,
              }
        }
        insights={
          <LoanInsights
            loans={collection.items}
            figuresFor={figuresFor}
            calculationFor={calculationFor}
            isResolving={isResolving}
            onOpenCalculator={openInCalculator}
            scenarioFor={scenarioOf}
            onDownloadPdf={downloadPdf}
          />
        }
        formPreview={(values) => loanPreview(values, bankById.get(String(values.bankId))?.name)}
        hasFormExtraError={Object.keys(dues.errors).length > 0}
        formExtra={
          <DueSettingsSection
            form={dues}
            disabled={screen.isSubmitting}
            hint={
              screen.values.isFlexible
                ? screen.values.paymentFrequency && screen.values.paymentStartDate
                  ? undefined
                  : "This loan is on Tasks once it says how often you pay and from which date."
                : screen.values.emiDay && screen.values.emiAmount
                  ? undefined
                  : "The EMI is on Tasks once this loan has an EMI amount and an EMI day."
            }
          />
        }
      />

      <DueSettingsNotice form={dues} />

      <LoanPaymentsDialog
        loan={collection.items.find((loan) => loan.id === paymentsLoanId) ?? null}
        reloadToken={collection.reloadToken}
        onClose={() => setPaymentsLoanId(null)}
        onChanged={collection.refetch}
      />

      <ImportLoanDialog
        open={loanDialog.isOpen}
        loan={loanDialog.loan}
        onClose={closeImport}
        onSaved={collection.refetch}
      />
    </>
  );
};

export default LoansPage;
