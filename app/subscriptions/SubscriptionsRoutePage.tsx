"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import {
  listRecurringItems,
  createRecurringItem,
  updateRecurringItem,
  removeRecurringItem,
} from "@/services/finance/recurring";
import type {
  RecurringItem,
  CreateRecurringItemPayload,
} from "@/types/FinanceTypes";
import {
  AmountMode,
  RecurrenceFrequency,
  ReminderOffset,
} from "@/types/FinanceTypes";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import AddButton from "@/components/Common/AddButton/AddButton";
import {
  CardGrid,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  RecordCard,
  StatusPill,
  WorkspacePage,
} from "@/components/Workspace";
import SummaryTiles from "@/components/Records/SummaryTiles/SummaryTiles";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import {
  formatFrequency,
  monthlyEquivalent,
  yearlyEquivalent,
} from "@/sdk/finance/recurring";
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
import PauseOutlinedIcon from "@mui/icons-material/PauseOutlined";
import PlayArrowOutlinedIcon from "@mui/icons-material/PlayArrowOutlined";
import StopOutlinedIcon from "@mui/icons-material/StopOutlined";
import {
  SUBSCRIPTION_PRESETS,
  getSubscriptionPreset,
} from "@/constants/subscriptions";
import { formatPaise } from "@/helpers/money";
import { getCached, setCached } from "@/helpers/localCache";
import styles from "./SubscriptionsRoutePage.module.css";

const STATUS_TONE = {
  active: "success",
  paused: "warning",
  stopped: "neutral",
} as const;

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
  const [items, setItems] = useState<RecurringItem[]>(
    () => getCached<RecurringItem[]>("recurringItems") ?? [],
  );
  const [loading, setLoading] = useState(
    () => getCached<RecurringItem[]>("recurringItems") === null,
  );
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [customMode, setCustomMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const cached = getCached<RecurringItem[]>("recurringItems");
    if (cached) {
      setItems(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await listRecurringItems(authorisedRequest);
      const list = (res as { items?: RecurringItem[] }).items ?? [];
      setItems(list);
      setCached("recurringItems", list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [authorisedRequest]);

  useEffect(() => {
    void load();
  }, [load]);

  const subscriptions = useMemo(
    () => items.filter((i) => i.tagId === "subscriptions"),
    [items],
  );

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setCustomMode(false);
    setDialogOpen(true);
  };
  const openEdit = (item: RecurringItem) => {
    setEditing(item);
    const preset = getSubscriptionPreset(item.title);
    setCustomMode(!preset);
    setForm({
      title: item.title,
      amount: item.fixedAmount !== null ? String(item.fixedAmount / 100) : "",
      frequency: item.frequency,
      frequencyDay: item.frequencyDay
        ? String(item.frequencyDay)
        : String(new Date(item.anchorDate || today()).getDate()),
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
    if (!title) {
      setError("Title is required.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Amount must be greater than 0.");
      return;
    }
    const monthBased = [
      "monthly",
      "bimonthly",
      "quarterly",
      "half_yearly",
      "yearly",
    ].includes(form.frequency);
    const weekBased = ["weekly", "biweekly"].includes(form.frequency);
    const frequencyDay =
      monthBased || weekBased ? Number(form.frequencyDay) : undefined;
    if (
      (monthBased || weekBased) &&
      (!Number.isFinite(frequencyDay) || !frequencyDay)
    ) {
      setError("Frequency day is required.");
      return;
    }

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
      if (editing)
        await updateRecurringItem(authorisedRequest, editing.id, payload);
      else await createRecurringItem(authorisedRequest, payload);
      setDialogOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (
    item: RecurringItem,
    status: "active" | "paused" | "stopped",
  ) => {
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

  const deletion = usePendingDelete<RecurringItem>(async (item) => {
    try {
      await removeRecurringItem(authorisedRequest, item.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  });

  /** What the active subscriptions cost, as a monthly and a yearly figure (integer paise). */
  const summaryTiles = useMemo(() => {
    const active = subscriptions.filter(
      (item) => item.status === "active" && item.fixedAmount !== null,
    );
    if (subscriptions.length === 0) return [];
    const monthly = active.reduce(
      (sum, item) =>
        sum + monthlyEquivalent(item.fixedAmount ?? 0, item.frequency),
      0,
    );
    const yearly = active.reduce(
      (sum, item) =>
        sum + yearlyEquivalent(item.fixedAmount ?? 0, item.frequency),
      0,
    );
    return [
      {
        label: "Active",
        value: String(active.length),
        subValue: `of ${subscriptions.length} subscriptions`,
      },
      {
        label: "Per month",
        value: formatPaise(monthly),
        subValue: "active subscriptions",
      },
      {
        label: "Per year",
        value: formatPaise(yearly),
        subValue: "if nothing changes",
      },
    ];
  }, [subscriptions]);

  return (
    <WorkspacePage
      title="Subscriptions"
      subtitle="Streaming, software and memberships, and what they add up to."
      actions={<AddButton onClick={openCreate}>Add subscription</AddButton>}
    >
      {error && <ErrorBanner>{error}</ErrorBanner>}
      {!loading && (
        <SummaryTiles tiles={summaryTiles} isLoading={false} error={null} />
      )}
      {loading ? (
        <LoadingState label="Loading subscriptions" />
      ) : subscriptions.length === 0 ? (
        <EmptyState
          title="No subscriptions yet"
          message="Add subscriptions like Netflix, Prime, ChatGPT and more."
        />
      ) : (
        <CardGrid>
          {subscriptions.map((item) => {
            const preset = getSubscriptionPreset(item.title);
            return (
              <RecordCard
                key={item.id}
                testId="subscription-card"
                noun="subscription"
                leading={
                  preset?.iconUrl ? (
                    <img
                      src={preset.iconUrl}
                      alt=""
                      width={28}
                      height={28}
                      className={styles.icon}
                    />
                  ) : (
                    <span className={styles.initial}>
                      {item.title.charAt(0).toUpperCase()}
                    </span>
                  )
                }
                title={item.title}
                subtitle={formatFrequency(item.frequency)}
                trailing={
                  <StatusPill
                    tone={
                      STATUS_TONE[item.status as keyof typeof STATUS_TONE] ??
                      "neutral"
                    }
                  >
                    {item.status}
                  </StatusPill>
                }
                stats={[
                  {
                    label: "Amount",
                    value:
                      item.fixedAmount !== null
                        ? formatPaise(item.fixedAmount)
                        : "Variable",
                    strong: true,
                  },
                  { label: "Next due", value: item.nextDueDate || "—" },
                  {
                    label: "Started",
                    value: item.anchorDate?.slice(0, 10) || "—",
                  },
                  {
                    label: "Per month",
                    value:
                      item.fixedAmount !== null
                        ? formatPaise(
                            monthlyEquivalent(item.fixedAmount, item.frequency),
                          )
                        : "—",
                  },
                ]}
                onEdit={() => openEdit(item)}
                onDelete={() => deletion.ask(item)}
                extraActions={
                  <>
                    {item.status !== "active" && (
                      <Tooltip title="Resume">
                        <IconButton
                          size="small"
                          onClick={() => void setStatus(item, "active")}
                          aria-label="Resume subscription"
                        >
                          <PlayArrowOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {item.status === "active" && (
                      <Tooltip title="Pause">
                        <IconButton
                          size="small"
                          onClick={() => void setStatus(item, "paused")}
                          aria-label="Pause subscription"
                        >
                          <PauseOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {item.status !== "stopped" && (
                      <Tooltip title="Stop">
                        <IconButton
                          size="small"
                          onClick={() => void setStatus(item, "stopped")}
                          aria-label="Stop subscription"
                        >
                          <StopOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </>
                }
              />
            );
          })}
        </CardGrid>
      )}

      <AppDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullScreen
      >
        <DialogTitle>
          {editing ? "Edit subscription" : "Add subscription"}
        </DialogTitle>
        <DialogContent className={styles.form}>
          <TextField
            select
            label="Subscription"
            value={
              customMode
                ? "__custom__"
                : SUBSCRIPTION_PRESETS.find((p) => p.name === form.title)
                    ?.name || ""
            }
            onChange={(e) => {
              const val = String(e.target.value);
              if (val === "__custom__") {
                setCustomMode(true);
                setForm((f) => ({ ...f, title: "" }));
              } else {
                setCustomMode(false);
                setForm((f) => ({ ...f, title: val }));
              }
            }}
            fullWidth
            SelectProps={{
              renderValue: (val) => {
                if (val === "__custom__") return "Other (custom)";
                const preset = SUBSCRIPTION_PRESETS.find((p) => p.name === val);
                return (
                  <span className={styles.option}>
                    {preset?.iconUrl && (
                      <img
                        src={preset.iconUrl}
                        alt=""
                        width={18}
                        height={18}
                        className={styles.optionIcon}
                      />
                    )}
                    {String(val || "Select a subscription")}
                  </span>
                );
              },
            }}
          >
            <MenuItem value="">Select a subscription</MenuItem>
            {SUBSCRIPTION_PRESETS.map((p) => (
              <MenuItem key={p.key} value={p.name}>
                <span className={styles.option}>
                  {p.iconUrl && (
                    <img
                      src={p.iconUrl}
                      alt=""
                      width={18}
                      height={18}
                      className={styles.optionIcon}
                    />
                  )}
                  {p.name}
                </span>
              </MenuItem>
            ))}
            <MenuItem value="__custom__">Other (custom)</MenuItem>
          </TextField>
          {customMode && (
            <TextField
              label="Subscription name"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              fullWidth
              required
            />
          )}
          <TextField
            label="Amount (₹)"
            type="number"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            fullWidth
            required
          />
          <TextField
            select
            label="Frequency"
            value={form.frequency}
            onChange={(e) => {
              const frequency = e.target.value as RecurrenceFrequency;
              const weekBased = ["weekly", "biweekly"].includes(frequency);
              setForm((f) => ({
                ...f,
                frequency,
                frequencyDay: weekBased
                  ? "1"
                  : String(new Date(f.anchorDate || today()).getDate() || 1),
              }));
            }}
            fullWidth
          >
            {Object.values(RecurrenceFrequency).map((f) => (
              <MenuItem key={f} value={f}>
                {f.replace("_", " ")}
              </MenuItem>
            ))}
          </TextField>
          {[
            "monthly",
            "bimonthly",
            "quarterly",
            "half_yearly",
            "yearly",
          ].includes(form.frequency) && (
            <TextField
              label="Day of month"
              type="number"
              inputProps={{ min: 1, max: 31 }}
              value={form.frequencyDay}
              onChange={(e) =>
                setForm((f) => ({ ...f, frequencyDay: e.target.value }))
              }
              fullWidth
              required
            />
          )}
          {["weekly", "biweekly"].includes(form.frequency) && (
            <TextField
              select
              label="Day of week"
              value={form.frequencyDay}
              onChange={(e) =>
                setForm((f) => ({ ...f, frequencyDay: e.target.value }))
              }
              fullWidth
              required
            >
              {[
                ["1", "Monday"],
                ["2", "Tuesday"],
                ["3", "Wednesday"],
                ["4", "Thursday"],
                ["5", "Friday"],
                ["6", "Saturday"],
                ["7", "Sunday"],
              ].map(([v, l]) => (
                <MenuItem key={v} value={v}>
                  {l}
                </MenuItem>
              ))}
            </TextField>
          )}
          <TextField
            label="Start date"
            type="date"
            value={form.anchorDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, anchorDate: e.target.value }))
            }
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            select
            label="Due reminder"
            value={form.dueReminder}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                dueReminder: e.target.value as ReminderOffset,
              }))
            }
            fullWidth
          >
            {Object.values(ReminderOffset).map((r) => (
              <MenuItem key={r} value={r}>
                {r.replace(/_/g, " ")}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Stop reminder"
            value={form.stopReminder}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                stopReminder: e.target.value as ReminderOffset,
              }))
            }
            fullWidth
          >
            {Object.values(ReminderOffset).map((r) => (
              <MenuItem key={r} value={r}>
                {r.replace(/_/g, " ")}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button
            onClick={() => void save()}
            variant="contained"
            disabled={saving || !form.title.trim() || !form.amount}
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </AppDialog>
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete subscription"
        message="This subscription and its reminders will be removed."
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => {
          void deletion.confirm();
        }}
      />
    </WorkspacePage>
  );
};

const SubscriptionsRoutePage = () => (
  <RequireAuth>
    <SubscriptionsPage />
  </RequireAuth>
);
export default SubscriptionsRoutePage;
