"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { banksService } from "@/services/finance/entities";
import type { Bank, CreateBankPayload } from "@/types/FinanceTypes";
import { AccountType } from "@/types/FinanceTypes";
import { ACCOUNT_TYPE_OPTIONS } from "@/constants/records";
import { POPULAR_BANKS } from "@/constants/popularBanks";
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Button,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import EmptyState from "@/components/Common/EmptyState/EmptyState";

const emptyForm: CreateBankPayload = {
  name: "",
  accountLast4: "",
  accountHolderName: "",
  accountType: AccountType.SAVINGS,
  logoKey: undefined,
};

const BankAccountsPage = () => {
  const { authorisedRequest } = useAuth();
  const [items, setItems] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Bank | null>(null);
  const [form, setForm] = useState<CreateBankPayload>({ ...emptyForm });
  const [customMode, setCustomMode] = useState(false);
  const [touched, setTouched] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = (await banksService.list(authorisedRequest)) as { items?: Bank[] } | Bank[];
      const list = Array.isArray(res) ? res : res.items ?? [];
      setItems(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load bank accounts");
    } finally {
      setLoading(false);
    }
  }, [authorisedRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setCustomMode(false);
    setTouched(false);
    setDialogOpen(true);
  };

  const openEdit = (bank: Bank) => {
    setEditing(bank);
    const popular = POPULAR_BANKS.find((b) => b.name === bank.name);
    setCustomMode(!popular);
    setForm({
      name: bank.name,
      branch: bank.branch ?? undefined,
      accountLast4: bank.accountLast4,
      accountHolderName: bank.accountHolderName,
      accountType: bank.accountType,
      notes: bank.notes ?? undefined,
      logoKey: bank.logoKey ?? undefined,
    });
    setTouched(false);
    setDialogOpen(true);
  };

  const last4Valid = /^\d{4}$/.test(form.accountLast4);
  const nameValid = form.name.trim().length > 0;
  const holderValid = form.accountHolderName.trim().length > 0;
  const isValid = nameValid && holderValid && last4Valid;

  const save = async () => {
    setTouched(true);
    if (!isValid) return;
    try {
      if (editing) {
        await banksService.update(authorisedRequest, editing.id, form);
      } else {
        await banksService.create(authorisedRequest, form);
      }
      setDialogOpen(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this bank account?")) return;
    try {
      await banksService.remove(authorisedRequest, id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  };

  const selectedBank = POPULAR_BANKS.find((b) => b.name === form.name);

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Bank Accounts</h1>
        <button
          onClick={openCreate}
          style={{ padding: "8px 16px", borderRadius: 8, background: "var(--primary)", color: "#fff", border: "none", cursor: "pointer" }}
        >
          Add bank account
        </button>
      </div>
      {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No bank accounts yet" description="Add a bank account to link cards and deposits." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map((bank) => {
            const pb = POPULAR_BANKS.find((b) => b.name === bank.name);
            return (
              <div
                key={bank.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: "var(--background-secondary)",
                  border: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  {pb ? (
                    <img
                      src={pb.logoUrl}
                      alt=""
                      width={32}
                      height={32}
                      style={{ objectFit: "contain", borderRadius: 4, flexShrink: 0 }}
                      onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
                    />
                  ) : (
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 4,
                        background: "var(--accent-soft)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        color: "var(--primary)",
                        flexShrink: 0,
                      }}
                    >
                      {bank.name.charAt(0)}
                    </span>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{bank.name}</div>
                    <div style={{ fontSize: "0.85rem", color: "var(--foreground-secondary)" }}>
                      {bank.accountHolderName} · ····{bank.accountLast4} · {bank.accountType}
                    </div>
                    {bank.linkedDebitCards.length +
                      bank.linkedCreditCards.length +
                      bank.linkedFDs.length +
                      bank.linkedRDs.length >
                      0 && (
                      <div style={{ fontSize: "0.75rem", color: "var(--foreground-caption)", marginTop: 4 }}>
                        Linked: {bank.linkedDebitCards.length} debit, {bank.linkedCreditCards.length} credit,{" "}
                        {bank.linkedFDs.length} FD, {bank.linkedRDs.length} RD
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  <button
                    onClick={() => openEdit(bank)}
                    aria-label="Edit"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      border: "1px solid var(--border-color)",
                      background: "transparent",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => remove(bank.id)}
                    aria-label="Delete"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      border: "1px solid var(--border-color)",
                      background: "transparent",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--loss)",
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AppDialog open={dialogOpen} onClose={() => setDialogOpen(false)} size="sm" fullScreen>
        <DialogTitle>{editing ? "Edit bank account" : "Add bank account"}</DialogTitle>
        <DialogContent>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 8 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Bank</InputLabel>
              <Select
                value={customMode ? "Other" : form.name}
                label="Bank"
                onChange={(e) => {
                  const val = String(e.target.value);
                  if (val === "Other") {
                    setCustomMode(true);
                    setForm({ ...form, name: "", logoKey: undefined });
                  } else {
                    setCustomMode(false);
                    const bank = POPULAR_BANKS.find((b) => b.name === val);
                    setForm({ ...form, name: val, logoKey: bank?.slug ?? undefined });
                  }
                }}
                renderValue={(val) => {
                  const bank = POPULAR_BANKS.find((b) => b.name === val);
                  return (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      {bank && (
                        <img src={bank.logoUrl} alt="" width={18} height={18} style={{ objectFit: "contain" }} onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")} />
                      )}
                      {val || "Select a bank"}
                    </span>
                  );
                }}
              >
                <MenuItem value="">Select a bank</MenuItem>
                {POPULAR_BANKS.map((bank) => (
                  <MenuItem key={bank.slug} value={bank.name}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <img
                        src={bank.logoUrl}
                        alt=""
                        width={18}
                        height={18}
                        style={{ objectFit: "contain" }}
                        onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
                      />
                      {bank.name}
                    </span>
                  </MenuItem>
                ))}
                <MenuItem value="Other">Other (type manually)</MenuItem>
              </Select>
            </FormControl>
            {customMode && (
              <TextField
                label="Bank name"
                size="small"
                fullWidth
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            )}
            <TextField
              label="Account holder"
              size="small"
              fullWidth
              value={form.accountHolderName}
              onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })}
            />
            <TextField
              label="Last 4 digits"
              size="small"
              fullWidth
              value={form.accountLast4}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                setForm({ ...form, accountLast4: v });
              }}
              inputProps={{ inputMode: "numeric", pattern: "[0-9]*", maxLength: 4 }}
              error={touched && !last4Valid}
              helperText={touched && !last4Valid ? "Enter exactly 4 digits" : ""}
            />
            <TextField
              label="Branch"
              size="small"
              fullWidth
              value={form.branch ?? ""}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            />
            <TextField
              select
              label="Account type"
              size="small"
              fullWidth
              value={form.accountType}
              onChange={(e) => setForm({ ...form, accountType: e.target.value as AccountType })}
            >
              {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Notes"
              size="small"
              fullWidth
              multiline
              value={form.notes ?? ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={!isValid}>
            Save
          </Button>
        </DialogActions>
      </AppDialog>
    </AppShell>
  );
};

const BankAccountsRoutePage = () => (
  <RequireAuth>
    <BankAccountsPage />
  </RequireAuth>
);

export default BankAccountsRoutePage;
