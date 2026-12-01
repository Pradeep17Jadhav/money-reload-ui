"use client";

import { useCallback, useEffect, useState } from "react";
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
  IconButton,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import EmptyState from "@/components/Common/EmptyState/EmptyState";

const BankAccountsPage = () => {
  const { authorisedRequest } = useAuth();
  const [items, setItems] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Bank | null>(null);
  const [form, setForm] = useState<CreateBankPayload>({
    name: "",
    accountLast4: "",
    accountHolderName: "",
    accountType: AccountType.SAVINGS,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = (await banksService.list(authorisedRequest)) as { items?: Bank[] } | Bank[];
      const list = Array.isArray(res) ? res : res.items ?? [];
      setItems(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load banks");
    } finally {
      setLoading(false);
    }
  }, [authorisedRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", accountLast4: "", accountHolderName: "", accountType: AccountType.SAVINGS });
    setDialogOpen(true);
  };

  const openEdit = (bank: Bank) => {
    setEditing(bank);
    setForm({
      name: bank.name,
      branch: bank.branch ?? undefined,
      accountLast4: bank.accountLast4,
      accountHolderName: bank.accountHolderName,
      accountType: bank.accountType,
      notes: bank.notes ?? undefined,
    });
    setDialogOpen(true);
  };

  const save = async () => {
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
    if (!window.confirm("Delete this bank?")) return;
    try {
      await banksService.remove(authorisedRequest, id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Banks</h1>
        <button onClick={openCreate} style={{ padding: "8px 16px", borderRadius: 8, background: "var(--primary)", color: "#fff", border: "none", cursor: "pointer" }}>
          Add bank
        </button>
      </div>
      {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No banks yet" description="Add a bank to link cards and deposits." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map((bank) => (
            <div key={bank.id} style={{ padding: 16, borderRadius: 12, background: "var(--background-secondary)", border: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {(() => {
                  const pb = POPULAR_BANKS.find((b) => b.name === bank.name);
                  return pb ? (
                    <img src={pb.logoUrl} alt="" width={28} height={28} style={{ objectFit: "contain", borderRadius: 4 }} onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")} />
                  ) : (
                    <span style={{ width: 28, height: 28, borderRadius: 4, background: "var(--accent-soft)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "var(--primary)" }}>
                      {bank.name.charAt(0)}
                    </span>
                  );
                })()}
                <div>
                  <div style={{ fontWeight: 600 }}>{bank.name}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--foreground-secondary)" }}>
                  {bank.accountHolderName} · ····{bank.accountLast4} · {bank.accountType}
                </div>
                {bank.linkedDebitCards.length + bank.linkedCreditCards.length + bank.linkedFDs.length + bank.linkedRDs.length > 0 && (
                  <div style={{ fontSize: "0.75rem", color: "var(--foreground-caption)", marginTop: 4 }}>
                    Linked: {bank.linkedDebitCards.length} debit, {bank.linkedCreditCards.length} credit, {bank.linkedFDs.length} FD, {bank.linkedRDs.length} RD
                  </div>
                )}
              </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => openEdit(bank)} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid var(--border-color)", background: "transparent", cursor: "pointer" }}>Edit</button>
                <button onClick={() => remove(bank.id)} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid var(--border-color)", background: "transparent", cursor: "pointer" }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AppDialog open={dialogOpen} onClose={() => setDialogOpen(false)} size="sm">
        <DialogTitle>{editing ? "Edit bank" : "Add bank"}</DialogTitle>
        <DialogContent>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 8 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Popular bank</InputLabel>
              <Select
                value=""
                label="Popular bank"
                onChange={(e) => {
                  const bank = POPULAR_BANKS.find((b) => b.name === e.target.value);
                  if (bank) {
                    setForm({ ...form, name: bank.name, logoKey: bank.slug });
                  }
                }}
              >
                <MenuItem value="">Select a popular bank</MenuItem>
                {POPULAR_BANKS.map((bank) => (
                  <MenuItem key={bank.slug} value={bank.name}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <img
                        src={bank.logoUrl}
                        alt=""
                        width={18}
                        height={18}
                        style={{ objectFit: "contain" }}
                        onError={(ev) => {
                          (ev.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                      {bank.name}
                    </span>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField label="Name" size="small" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Account holder" size="small" fullWidth value={form.accountHolderName} onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })} />
            <TextField label="Last 4 digits" size="small" fullWidth value={form.accountLast4} onChange={(e) => setForm({ ...form, accountLast4: e.target.value })} />
            <TextField label="Branch" size="small" fullWidth value={form.branch ?? ""} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
            <TextField select label="Account type" size="small" fullWidth value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value as AccountType })}>
              {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </TextField>
            <TextField label="Notes" size="small" fullWidth multiline value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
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
