"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/authContext";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { PATHS } from "@/constants/path";
import StepShell from "@/components/Common/StepShell/StepShell";
import { ErrorBanner, FormStack } from "@/components/Workspace";

import styles from "./RecurringItemNewRoutePage.module.css";
import TagPicker from "@/components/Common/TagPicker/TagPicker";
import EntityPicker from "@/components/Common/EntityPicker/EntityPicker";
import {
  REMINDER_OFFSET_OPTIONS,
  AMOUNT_MODE_OPTIONS,
  COUNTERPARTY_KIND_OPTIONS,
  RECURRENCE_OPTIONS,
} from "@/constants/records";
import { createRecurringItem } from "@/services/finance/recurring";
import { formatPaise } from "@/helpers/money";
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

const RecurringItemNewPage = () => {
  const { authorisedRequest } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [tagPickerOpen, setTagPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    frequency: "monthly" as string,
    frequencyDay: "" as string,
    amountMode: "fixed" as string,
    fixedAmount: "" as string,
    counterpartyKind: "" as string,
    counterpartyId: "" as string,
    tagId: null as string | null,
    subtagId: null as string | null,
    dueReminder: "never" as string,
    stopReminder: "never" as string,
    notes: "",
  });

  const [merchants, setMerchants] = useState<
    { value: string; label: string }[]
  >([]);
  const [contacts, setContacts] = useState<{ value: string; label: string }[]>(
    [],
  );
  const [banks, setBanks] = useState<{ value: string; label: string }[]>([]);

  const dayLabel =
    form.frequency === "weekly" || form.frequency === "biweekly"
      ? "Day of week (1-7)"
      : form.frequency === "daily"
        ? "Not applicable"
        : "Day of month (1-31)";

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await createRecurringItem(authorisedRequest, {
        title: form.title,
        frequency: form.frequency as never,
        frequencyDay: form.frequencyDay ? Number(form.frequencyDay) : undefined,
        amountMode: form.amountMode as never,
        fixedAmount:
          form.amountMode === "fixed" && form.fixedAmount
            ? Number(form.fixedAmount) * 100
            : undefined,
        counterpartyKind: (form.counterpartyKind || undefined) as never,
        counterpartyId: form.counterpartyId || undefined,
        tagId: (form.tagId as never) ?? undefined,
        subtagId: (form.subtagId as never) ?? undefined,
        dueReminder: form.dueReminder as never,
        stopReminder: form.stopReminder as never,
        notes: form.notes || undefined,
      });
      router.push(PATHS.RECURRING_ITEMS);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <StepShell
        title="New recurring expense"
        step={step}
        totalSteps={3}
        footer={
          <>
            {step > 1 && (
              <Button onClick={() => setStep(step - 1)}>Back</Button>
            )}
            {step < 3 ? (
              <Button
                variant="contained"
                onClick={() => setStep(step + 1)}
                disabled={!form.title}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={save}
                disabled={saving || !form.title}
              >
                {saving ? "Saving…" : "Save"}
              </Button>
            )}
          </>
        }
      >
        {error && <ErrorBanner>{error}</ErrorBanner>}

        {step === 1 && (
          <FormStack>
            <TextField
              label="Name"
              size="small"
              fullWidth
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <FormControl fullWidth size="small">
              <InputLabel>Frequency</InputLabel>
              <Select
                value={form.frequency}
                label="Frequency"
                onChange={(e) =>
                  setForm({ ...form, frequency: String(e.target.value) })
                }
              >
                {RECURRENCE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {form.frequency === "weekly" || form.frequency === "biweekly" ? (
              <FormControl fullWidth size="small">
                <InputLabel>Day of week</InputLabel>
                <Select
                  value={form.frequencyDay || "1"}
                  label="Day of week"
                  onChange={(e) =>
                    setForm({ ...form, frequencyDay: String(e.target.value) })
                  }
                >
                  {[
                    "Sunday",
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                  ].map((name, index) => (
                    <MenuItem key={name} value={String(index + 1)}>
                      {name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : form.frequency !== "daily" ? (
              <TextField
                label={dayLabel}
                size="small"
                fullWidth
                value={form.frequencyDay}
                onChange={(e) =>
                  setForm({ ...form, frequencyDay: e.target.value })
                }
              />
            ) : null}
          </FormStack>
        )}

        {step === 2 && (
          <FormStack>
            <FormControl fullWidth size="small">
              <InputLabel>Amount</InputLabel>
              <Select
                value={form.amountMode}
                label="Amount"
                onChange={(e) =>
                  setForm({ ...form, amountMode: String(e.target.value) })
                }
              >
                {AMOUNT_MODE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {form.amountMode === "fixed" && (
              <TextField
                label="Fixed amount (₹)"
                size="small"
                fullWidth
                value={form.fixedAmount}
                onChange={(e) =>
                  setForm({ ...form, fixedAmount: e.target.value })
                }
              />
            )}
            <FormControl fullWidth size="small">
              <InputLabel>Payee type</InputLabel>
              <Select
                value={form.counterpartyKind}
                label="Payee type"
                onChange={(e) =>
                  setForm({
                    ...form,
                    counterpartyKind: String(e.target.value),
                    counterpartyId: "",
                  })
                }
              >
                <MenuItem value="">None</MenuItem>
                {COUNTERPARTY_KIND_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {form.counterpartyKind && (
              <EntityPicker
                label="Payee"
                value={form.counterpartyId}
                onChange={(v) => setForm({ ...form, counterpartyId: v })}
                options={
                  form.counterpartyKind === "merchant"
                    ? merchants
                    : form.counterpartyKind === "contact"
                      ? contacts
                      : banks
                }
                kind={form.counterpartyKind as "merchant" | "contact" | "bank"}
              />
            )}
            <div>
              <Button variant="outlined" onClick={() => setTagPickerOpen(true)}>
                {form.tagId ? "Change tag" : "Select tag"}
              </Button>
              {form.tagId && (
                <span className={styles.tag}>
                  {form.tagId} / {form.subtagId}
                </span>
              )}
            </div>
            <TagPicker
              open={tagPickerOpen}
              onClose={() => setTagPickerOpen(false)}
              value={
                form.tagId
                  ? {
                      tagId: form.tagId as never,
                      subtagId: form.subtagId as never,
                    }
                  : undefined
              }
              onChange={(v) =>
                setForm({ ...form, tagId: v.tagId, subtagId: v.subtagId })
              }
            />
          </FormStack>
        )}

        {step === 3 && (
          <FormStack>
            <FormControl fullWidth size="small">
              <InputLabel>Due reminder</InputLabel>
              <Select
                value={form.dueReminder}
                label="Due reminder"
                onChange={(e) =>
                  setForm({ ...form, dueReminder: String(e.target.value) })
                }
              >
                {REMINDER_OFFSET_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>Stop reminder</InputLabel>
              <Select
                value={form.stopReminder}
                label="Stop reminder"
                onChange={(e) =>
                  setForm({ ...form, stopReminder: String(e.target.value) })
                }
              >
                {REMINDER_OFFSET_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Notes"
              size="small"
              fullWidth
              multiline
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </FormStack>
        )}
      </StepShell>
    </>
  );
};

const RecurringItemNewRoutePage = () => (
  <RequireAuth>
    <RecurringItemNewPage />
  </RequireAuth>
);
export default RecurringItemNewRoutePage;
