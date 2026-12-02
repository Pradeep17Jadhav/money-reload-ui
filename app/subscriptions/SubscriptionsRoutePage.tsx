"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import {
  listRecurringItems,
  createRecurringItem,
  updateRecurringItem,
  removeRecurringItem,
} from "@/services/finance/recurring";
import type { RecurringItem, CreateRecurringItemPayload } from "@/types/FinanceTypes";
import { AmountMode, RecurrenceFrequency, ReminderOffset } from "@/types/FinanceTypes";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import AddButton from "@/components/Common/AddButton/AddButton";
import EmptyState from "@/components/Common/EmptyState/EmptyState";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Tooltip,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PauseOutlinedIcon from "@mui/icons-material/PauseOutlined";
import PlayArrowOutlinedIcon from "@mui/icons-material/PlayArrowOutlined";
import StopOutlinedIcon from "@mui/icons-material/StopOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { SUBSCRIPTION_PRESETS, getSubscriptionPreset } from "@/constants/subscriptions";
import { formatPaise } from "@/helpers/money";
import { getCached, setCached } from "@/helpers/localCache";
import styles from "./SubscriptionsRoutePage.module.css";

type FormState = {
  title: string;
  amount: string;
  frequency: RecurrenceFrequency;
  frequencyDay: string;
  anchorDate: string;
  dueReminder: ReminderOffset;
  stopReminder: ReminderOffset;
};

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = (): FormState => ({
  title: "",
  amount: "",
  frequency: RecurrenceFrequency.MONTHLY,
  frequencyDay: String(new Date().getDate()),
  anchorDate: today(),
  dueReminder: ReminderOffset.NEVER,
  stopReminder: ReminderOffset.NEVER,
});

const SubscriptionsPage = () => {
  const { authorisedRequest } = useAuth();
  const [items, setItems] = useState<RecurringItem[]>(() => getCached<RecurringItem[]>("recurringItems") ?? []);
  const [loading, setLoading] = useState(() => getCached<RecurringItem[]>("recurringItems") === null);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [customMode, setCustomMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const cached = getCached<RecurringItem[]>("recurringItems");
    if (cached) { setItems(cached); setLoading(false); } else { setLoading(true); }
    setError(null);
    try {
      const res = await listRecurringItems(authorisedRequest);
      const list = (res as { items?: RecurringItem[] }).items ?? [];
      setItems(list);
      setCached("recurringItems", list);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, [authorisedRequest]);

  useEffect(() => { void load(); }, [load]);

  const subscriptions = useMemo(
    () => items.filter((i) => i.tagId === "subscriptions"),
    [items]
  );

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setCustomMode(false); setDialogOpen(true); };
  const openEdit = (item: RecurringItem) => {
    setEditing(item);
    const preset = getSubscriptionPreset(item.title);
    setCustomMode(!preset);
    setForm({
      title: item.title,
      amount: item.fixedAmount !== null ? String(item.fixedAmount / 100) : "",
      frequency: item.frequency,
      frequencyDay: item.frequencyDay ? String(item.frequencyDay) : String(new Date(item.anchorDate || today()).getDate()),
      anchorDate: item.anchorDate?.slice(0, 10) || today(),
      dueReminder: item.dueReminder,
      stopReminder: item.stopReminder,
    });
    setDialogOpen(true);
  };

  const save = async () => {
    setError(null);
    const title = form.title.trim();
    const amount = Number(form.amount);
    if (!title) { setError("Title is required."); return; }
    if (!Number.isFinite(amount) || amount <= 0) { setError("Amount must be greater than 0."); return; }
    const monthBased = ["monthly", "bimonthly", "quarterly", "half_yearly", "yearly"].includes(form.frequency);
    const weekBased = ["weekly", "biweekly"].includes(form.frequency);
    const frequencyDay = monthBased || weekBased ? Number(form.frequencyDay) : undefined;
    if ((monthBased || weekBased) && (!Number.isFinite(frequencyDay) || !frequencyDay)) { setError("Frequency day is required."); return; }

    setSaving(true);
    try {
      const preset = getSubscriptionPreset(title);
      const payload: CreateRecurringItemPayload = {
        title,
        anchorDate: form.anchorDate,
        frequency: form.frequency,
        ...(frequencyDay ? { frequencyDay } : {}),
        amountMode: AmountMode.FIXED,
        fixedAmount: Math.round(amount * 100),
        tagId: "subscriptions",
        subtagId: preset?.subtagId,
        dueReminder: form.dueReminder,
        stopReminder: form.stopReminder,
        status: editing?.status ?? "active",
      } as CreateRecurringItemPayload;
      if (editing) await updateRecurringItem(authorisedRequest, editing.id, payload);
      else await createRecurringItem(authorisedRequest, payload);
      setDialogOpen(false);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  };

  const setStatus = async (item: RecurringItem, status: "active" | "paused" | "stopped") => {
    const prev = items;
    const next = items.map((i) => (i.id === item.id ? { ...i, status } : i));
    setItems(next);
    setCached("recurringItems", next);
    try {
      await updateRecurringItem(authorisedRequest, item.id, { status } as any);
    } catch (e) {
      setItems(prev);
      setCached("recurringItems", prev);
      setError(e instanceof Error ? e.message : "Update failed");
    }
  };

  const remove = async (item: RecurringItem) => {
    if (!window.confirm("Delete this subscription?")) return;
    try { await removeRecurringItem(authorisedRequest, item.id); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
  };

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Subscriptions</h1>
        <AddButton onClick={openCreate}>Add subscription</AddButton>
      </div>

      {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
      {loading ? <p>Loading…</p> : subscriptions.length === 0 ? (
        <EmptyState title="No subscriptions yet" description="Add subscriptions like Netflix, Prime, ChatGPT and more." />
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "stretch" }}>
          {subscriptions.map((item) => {
            const preset = getSubscriptionPreset(item.title);
            return (
              <div key={item.id} data-testid="subscription-card" className={styles.card}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {preset?.iconUrl ? (
                    <img src={preset.iconUrl} alt="" width={28} height={28} style={{ borderRadius: 6 }} />
                  ) : (
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                      {item.title.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: 13, color: "var(--foreground-secondary)" }}>
                      {item.frequency.replace("_", " ")} · {item.status}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }}>
                    {item.fixedAmount !== null ? formatPaise(item.fixedAmount) : "Variable"}
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "var(--foreground-secondary)" }}>
                  Start: {item.anchorDate?.slice(0, 10) || "—"} · Due: {item.nextDueDate || "—"}
                </div>
                <div style={{ display: "flex", gap: 4, marginTop: "auto", justifyContent: "flex-end" }}>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => openEdit(item)} aria-label="Edit subscription">
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  {item.status !== "active" && (
                    <Tooltip title="Resume">
                      <IconButton size="small" onClick={() => void setStatus(item, "active")} aria-label="Resume subscription">
                        <PlayArrowOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {item.status === "active" && (
                    <Tooltip title="Pause">
                      <IconButton size="small" onClick={() => void setStatus(item, "paused")} aria-label="Pause subscription">
                        <PauseOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {item.status !== "stopped" && (
                    <Tooltip title="Stop">
                      <IconButton size="small" onClick={() => void setStatus(item, "stopped")} aria-label="Stop subscription">
                        <StopOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => void remove(item)} aria-label="Delete subscription">
                      <DeleteOutlineOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AppDialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullScreen>
        <DialogTitle>{editing ? "Edit subscription" : "Add subscription"}</DialogTitle>
        <DialogContent style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 8 }}>
          <TextField
            select
            label="Subscription"
            value={customMode ? "__custom__" : (SUBSCRIPTION_PRESETS.find(p => p.name === form.title)?.name || "")}
            onChange={(e) => {
              const val = String(e.target.value);
              if (val === "__custom__") {
                setCustomMode(true);
                setForm(f => ({ ...f, title: "" }));
              } else {
                setCustomMode(false);
                setForm(f => ({ ...f, title: val }));
              }
            }}
            fullWidth
            SelectProps={{
              renderValue: (val) => {
                if (val === "__custom__") return "Other (custom)";
                const preset = SUBSCRIPTION_PRESETS.find(p => p.name === val);
                return (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    {preset?.iconUrl && <img src={preset.iconUrl} alt="" width={18} height={18} style={{ borderRadius: 4 }} />}
                    {String(val || "Select a subscription")}
                  </span>
                );
              },
            }}
          >
            <MenuItem value="">Select a subscription</MenuItem>
            {SUBSCRIPTION_PRESETS.map(p => (
              <MenuItem key={p.key} value={p.name}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  {p.iconUrl && <img src={p.iconUrl} alt="" width={18} height={18} style={{ borderRadius: 4 }} />}
                  {p.name}
                </span>
              </MenuItem>
            ))}
            <MenuItem value="__custom__">Other (custom)</MenuItem>
          </TextField>
          {customMode && (
            <TextField label="Subscription name" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} fullWidth required />
          )}
          <TextField label="Amount (₹)" type="number" value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))} fullWidth required />
          <TextField select label="Frequency" value={form.frequency} onChange={(e) => {
            const frequency = e.target.value as RecurrenceFrequency;
            const weekBased = ["weekly", "biweekly"].includes(frequency);
            setForm(f => ({ ...f, frequency, frequencyDay: weekBased ? "1" : String(new Date(f.anchorDate || today()).getDate() || 1) }));
          }} fullWidth>
            {Object.values(RecurrenceFrequency).map(f => <MenuItem key={f} value={f}>{f.replace("_", " ")}</MenuItem>)}
          </TextField>
          {["monthly", "bimonthly", "quarterly", "half_yearly", "yearly"].includes(form.frequency) && (
            <TextField label="Day of month" type="number" inputProps={{ min: 1, max: 31 }} value={form.frequencyDay} onChange={(e) => setForm(f => ({ ...f, frequencyDay: e.target.value }))} fullWidth required />
          )}
          {["weekly", "biweekly"].includes(form.frequency) && (
            <TextField select label="Day of week" value={form.frequencyDay} onChange={(e) => setForm(f => ({ ...f, frequencyDay: e.target.value }))} fullWidth required>
              {[["1","Monday"],["2","Tuesday"],["3","Wednesday"],["4","Thursday"],["5","Friday"],["6","Saturday"],["7","Sunday"]].map(([v,l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
          )}
          <TextField label="Start date" type="date" value={form.anchorDate} onChange={(e) => setForm(f => ({ ...f, anchorDate: e.target.value }))} fullWidth InputLabelProps={{ shrink: true }} />
          <TextField select label="Due reminder" value={form.dueReminder} onChange={(e) => setForm(f => ({ ...f, dueReminder: e.target.value as ReminderOffset }))} fullWidth>
            {Object.values(ReminderOffset).map(r => <MenuItem key={r} value={r}>{r.replace(/_/g, " ")}</MenuItem>)}
          </TextField>
          <TextField select label="Stop reminder" value={form.stopReminder} onChange={(e) => setForm(f => ({ ...f, stopReminder: e.target.value as ReminderOffset }))} fullWidth>
            {Object.values(ReminderOffset).map(r => <MenuItem key={r} value={r}>{r.replace(/_/g, " ")}</MenuItem>)}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={saving}>Cancel</Button>
          <Button onClick={() => void save()} variant="contained" disabled={saving || !form.title.trim() || !form.amount}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </AppDialog>
    </AppShell>
  );
};

const SubscriptionsRoutePage = () => (<RequireAuth><SubscriptionsPage /></RequireAuth>);
export default SubscriptionsRoutePage;
