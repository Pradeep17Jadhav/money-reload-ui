"use client";

import { useMemo } from "react";
import dayjs from "dayjs";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RecordDialog from "@/components/Records/RecordDialog/RecordDialog";
import { FieldGroup } from "@/components/Records/Field/Field";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress";
import { IconButton, Tooltip } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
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
import { projectInvestment } from "@/components/Investments/helpers/investmentProjection";
import BankLogo from "@/components/Cards/BankLogo";
import AddButton from "@/components/Common/AddButton/AddButton";
import TenurePie, { tenureProgress } from "@/components/Investments/TenurePie/TenurePie";
import { formatDateOnly } from "@/helpers/dates";
import { formatPaise, formatPercent } from "@/helpers/money";

const today = () => dayjs().format("YYYY-MM-DD");

const RDPage = () => {
  const baseQuery = useMemo(() => ({ type: [InvestmentType.RD] }), []);
  const { items: bankAccounts } = useCachedList<Bank>("banks", (req) => listBanks(req, { limit: 100 }));
  const bankById = useMemo(() => new Map(bankAccounts.map((b) => [b.id, b])), [bankAccounts]);
  const bankOptions = useMemo(
    () => bankAccounts.map((b) => ({ value: b.id, label: `${b.name} •••• ${b.accountLast4}` })),
    [bankAccounts]
  );
  const fields = useMemo(
    () =>
      buildInvestmentFields(bankOptions, (value) => (
        <BankLogo bankName={bankById.get(value)?.name ?? ""} size={18} />
      )),
    [bankOptions, bankById]
  );

  const collection = useRecordCollection<Investment>({
    list: listInvestments,
    remove: deleteInvestment,
    baseQuery,
    cacheKey: "rd",
  });
  const screen = useRecordsScreen<Investment>({
    fields,
    createDefaults: {
      type: InvestmentType.RD,
      status: "active",
      startDate: today(),
      compoundingsPerYear: String(CompoundingFrequency.QUARTERLY),
    },
    recordToValues: (investment) => investment as unknown as Record<string, unknown>,
    getId: (investment) => investment.id,
    create: createInvestment,
    update: updateInvestment,
    remove: deleteInvestment,
    onMutated: collection.refetch,
  });

  const { mode, values, visibleFields, errors, banner, isSubmitting, isDialogOpen, isDeleteOpen } = screen;
  const sortedItems = useMemo(
    () => [...collection.items].sort((a, b) => (b.startDate || "").localeCompare(a.startDate || "")),
    [collection.items]
  );

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Recurring Deposits</h1>
        <AddButton onClick={screen.openCreate}>Add recurring deposit</AddButton>
      </div>

      {collection.error && <p style={{ color: "var(--loss)" }}>{collection.error}</p>}

      {collection.isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 32 }}><CircularProgress size={28} /></div>
      ) : sortedItems.length === 0 ? (
        <p style={{ color: "var(--foreground-secondary)" }}>No recurring deposits yet.</p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "stretch" }}>
          {sortedItems.map((item) => {
            const projection = projectInvestment(item);
            const bank = item.bankId ? bankById.get(item.bankId) : undefined;
            const progress = tenureProgress(item.startDate, projection?.maturityDate);
            return (
              <div key={item.id} data-testid="rd-card" style={{ width: "min(360px, 100%)", border: "1px solid var(--border-color)", borderRadius: 12, padding: 16, background: "var(--background-secondary)", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                    <BankLogo bankName={bank?.name ?? item.institution ?? ""} size={28} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: "var(--foreground-secondary)" }}>
                        {bank ? `${bank.name} •••• ${bank.accountLast4}` : item.institution || "No bank linked"}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {item.status !== "active" && (
                      <span style={{ fontSize: 12, padding: "2px 8px", borderRadius: 999, background: "var(--background-primary)", border: "1px solid var(--border-color)", whiteSpace: "nowrap" }}>{item.status}</span>
                    )}
                    <TenurePie percent={progress} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 13 }}>
                  <div><div style={{ color: "var(--foreground-secondary)" }}>Monthly</div><div style={{ fontWeight: 600 }}>{item.monthlyAmount !== null ? formatPaise(item.monthlyAmount) : "-"}</div></div>
                  <div><div style={{ color: "var(--foreground-secondary)" }}>Total paid</div><div style={{ fontWeight: 600 }}>{projection ? formatPaise(projection.invested) : "-"}</div></div>
                  <div><div style={{ color: "var(--foreground-secondary)" }}>Rate</div><div style={{ fontWeight: 600 }}>{item.rate !== null ? formatPercent(item.rate) : "-"}</div></div>
                  <div><div style={{ color: "var(--foreground-secondary)" }}>Worth now</div><div style={{ fontWeight: 600 }}>{projection ? formatPaise(projection.currentValue) : "-"}</div></div>
                  <div><div style={{ color: "var(--foreground-secondary)" }}>Maturity</div><div style={{ fontWeight: 600 }}>{projection ? formatPaise(projection.maturityValue) : "-"}</div></div>
                  <div><div style={{ color: "var(--foreground-secondary)" }}>Matures</div><div>{projection?.maturityDate ? formatDateOnly(projection.maturityDate) : "-"}</div></div>
                </div>

                <div style={{ display: "flex", gap: 4, marginTop: "auto", justifyContent: "flex-end" }}>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => screen.openEdit(item)} aria-label="Edit recurring deposit">
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => screen.askDelete(item)} aria-label="Delete recurring deposit">
                      <DeleteOutlineOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RecordDialog
        open={isDialogOpen}
        title={mode === "edit" ? "Edit recurring deposit" : "Add recurring deposit"}
        banner={banner}
        isSubmitting={isSubmitting}
        submitLabel={mode === "edit" ? "save changes" : "add recurring deposit"}
        onClose={screen.close}
        onSubmit={() => { void screen.submit(); }}
      >
        <form id="record-form" onSubmit={(e) => { e.preventDefault(); void screen.submit(); }}>
          <FieldGroup fields={visibleFields} values={values} errors={errors} onChange={screen.handleChange} onBlur={screen.handleBlur} />
        </form>
      </RecordDialog>

      <AppDialog open={isDeleteOpen} onClose={screen.closeDelete} size="xs" testId="delete-record-dialog" fullScreen>
        <DialogTitle>Delete recurring deposit</DialogTitle>
        <DialogContent><p>This recurring deposit will be removed.</p></DialogContent>
        <DialogActions>
          <button type="button" onClick={screen.closeDelete} style={{ background: "none", border: "1px solid var(--border-color)", borderRadius: 8, padding: "8px 12px", cursor: "pointer" }}>Cancel</button>
          <button type="button" onClick={() => { void screen.confirmDelete(); }} style={{ background: "var(--loss)", color: "white", border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer" }}>Delete</button>
        </DialogActions>
      </AppDialog>
    </AppShell>
  );
};

export default RDPage;
