"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { merchantsService } from "@/services/finance/entities";
import type { Merchant, CreateMerchantPayload } from "@/types/FinanceTypes";
import { MerchantType } from "@/types/FinanceTypes";
import { MERCHANT_TYPE_OPTIONS } from "@/constants/records";
import {
  DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Button,
} from "@mui/material";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import EmptyState from "@/components/Common/EmptyState/EmptyState";

const MerchantsPage = () => {
  const { authorisedRequest } = useAuth();
  const [items, setItems] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Merchant | null>(null);
  const [form, setForm] = useState<CreateMerchantPayload>({ name: "", type: MerchantType.OTHER });

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = (await merchantsService.list(authorisedRequest)) as { items?: Merchant[] } | Merchant[];
      setItems(Array.isArray(res) ? res : res.items ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load merchants"); }
    finally { setLoading(false); }
  }, [authorisedRequest]);
  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm({ name: "", type: MerchantType.OTHER }); setDialogOpen(true); };
  const openEdit = (m: Merchant) => { setEditing(m); setForm({ name: m.name, location: m.location ?? undefined, type: m.type, notes: m.notes ?? undefined }); setDialogOpen(true); };
  const save = async () => {
    try {
      if (editing) await merchantsService.update(authorisedRequest, editing.id, form);
      else await merchantsService.create(authorisedRequest, form);
      setDialogOpen(false); load();
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
  };
  const remove = async (id: string) => {
    if (!window.confirm("Delete this merchant?")) return;
    try { await merchantsService.remove(authorisedRequest, id); load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
  };

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Merchants</h1>
        <button onClick={openCreate} style={{ padding: "8px 16px", borderRadius: 8, background: "var(--primary)", color: "#fff", border: "none", cursor: "pointer" }}>Add merchant</button>
      </div>
      {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <EmptyState title="No merchants yet" description="Add a merchant you pay." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map((m) => (
            <div key={m.id} style={{ padding: 16, borderRadius: 12, background: "var(--background-secondary)", border: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 600 }}>{m.name}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--foreground-secondary)" }}>{m.type}{m.location ? ` · ${m.location}` : ""}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => openEdit(m)} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid var(--border-color)", background: "transparent", cursor: "pointer" }}>Edit</button>
                <button onClick={() => remove(m.id)} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid var(--border-color)", background: "transparent", cursor: "pointer" }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <AppDialog open={dialogOpen} onClose={() => setDialogOpen(false)} size="sm" fullScreen>
        <DialogTitle>{editing ? "Edit merchant" : "Add merchant"}</DialogTitle>
        <DialogContent>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 8 }}>
            <TextField label="Name" size="small" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Location" size="small" fullWidth value={form.location ?? ""} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <TextField select label="Type" size="small" fullWidth value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as MerchantType })}>
              {MERCHANT_TYPE_OPTIONS.map((opt) => (<MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>))}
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

const MerchantsRoutePage = () => (<RequireAuth><MerchantsPage /></RequireAuth>);
export default MerchantsRoutePage;
