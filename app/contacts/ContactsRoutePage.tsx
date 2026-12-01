"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { contactsService } from "@/services/finance/entities";
import type { Contact, CreateContactPayload } from "@/types/FinanceTypes";
import { Relationship } from "@/types/FinanceTypes";
import { RELATIONSHIP_OPTIONS } from "@/constants/records";
import {
  DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Button,
} from "@mui/material";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import EmptyState from "@/components/Common/EmptyState/EmptyState";

const ContactsPage = () => {
  const { authorisedRequest } = useAuth();
  const [items, setItems] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState<CreateContactPayload>({ name: "", relationship: Relationship.OTHER });

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = (await contactsService.list(authorisedRequest)) as { items?: Contact[] } | Contact[];
      setItems(Array.isArray(res) ? res : res.items ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load contacts"); }
    finally { setLoading(false); }
  }, [authorisedRequest]);
  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm({ name: "", relationship: Relationship.OTHER }); setDialogOpen(true); };
  const openEdit = (c: Contact) => { setEditing(c); setForm({ name: c.name, mobile: c.mobile ?? undefined, email: c.email ?? undefined, city: c.city ?? undefined, country: c.country, relationship: c.relationship, notes: c.notes ?? undefined }); setDialogOpen(true); };
  const save = async () => {
    try {
      if (editing) await contactsService.update(authorisedRequest, editing.id, form);
      else await contactsService.create(authorisedRequest, form);
      setDialogOpen(false); load();
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
  };
  const remove = async (id: string) => {
    if (!window.confirm("Delete this contact?")) return;
    try { await contactsService.remove(authorisedRequest, id); load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
  };

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Contacts</h1>
        <button onClick={openCreate} style={{ padding: "8px 16px", borderRadius: 8, background: "var(--primary)", color: "#fff", border: "none", cursor: "pointer" }}>Add contact</button>
      </div>
      {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <EmptyState title="No contacts yet" description="Add a person you pay." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map((c) => (
            <div key={c.id} style={{ padding: 16, borderRadius: 12, background: "var(--background-secondary)", border: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 600 }}>{c.name}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--foreground-secondary)" }}>{c.relationship}{c.city ? ` · ${c.city}` : ""}{c.country ? `, ${c.country}` : ""}</div>
                {c.mobile && <div style={{ fontSize: "0.75rem", color: "var(--foreground-caption)" }}>{c.mobile}</div>}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => openEdit(c)} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid var(--border-color)", background: "transparent", cursor: "pointer" }}>Edit</button>
                <button onClick={() => remove(c.id)} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid var(--border-color)", background: "transparent", cursor: "pointer" }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <AppDialog open={dialogOpen} onClose={() => setDialogOpen(false)} size="sm" fullScreen>
        <DialogTitle>{editing ? "Edit contact" : "Add contact"}</DialogTitle>
        <DialogContent>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 8 }}>
            <TextField label="Name" size="small" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Mobile" size="small" fullWidth value={form.mobile ?? ""} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            <TextField label="Email" size="small" fullWidth value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <TextField label="City" size="small" fullWidth value={form.city ?? ""} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <TextField label="Country" size="small" fullWidth value={form.country ?? ""} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <TextField select label="Relationship" size="small" fullWidth value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value as Relationship })}>
              {RELATIONSHIP_OPTIONS.map((opt) => (<MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>))}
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

const ContactsRoutePage = () => (<RequireAuth><ContactsPage /></RequireAuth>);
export default ContactsRoutePage;
