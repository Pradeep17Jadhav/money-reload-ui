"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, SelectField, TextField } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { PATHS } from "@/constants/path";
import StepShell from "@/components/Common/StepShell/StepShell";
import { ErrorBanner, FormStack } from "@/components/Workspace";

import styles from "./RecurringItemNewRoutePage.module.css";
import TagPicker from "@/components/Common/TagPicker/TagPicker";
import EntityPicker from "@/components/Common/EntityPicker/EntityPicker";
import type { EntityOption } from "@/components/Common/EntityPicker/EntityPicker";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { listBanks, listContacts, listMerchants } from "@/services/finance/records";
import type { Bank, Contact, Merchant } from "@/types/FinanceTypes";
import {
  REMINDER_OFFSET_OPTIONS,
  AMOUNT_MODE_OPTIONS,
  COUNTERPARTY_KIND_OPTIONS,
  RECURRENCE_OPTIONS,
} from "@/constants/records";
import { createRecurringItem } from "@/services/finance/recurring";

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

  const merchants = useCachedList<Merchant>("payeeMerchants", (req) =>
    listMerchants(req, { limit: 100 }),
  );
  const contacts = useCachedList<Contact>("payeeContacts", (req) =>
    listContacts(req, { limit: 100 }),
  );
  const banks = useCachedList<Bank>("banks", (req) =>
    listBanks(req, { limit: 100 }),
  );
  const payees: Record<
    string,
    { error: string | null; options: EntityOption[] }
  > = {
    merchant: {
      error: merchants.error,
      options: merchants.items.map(({ id, name }) => ({ value: id, label: name })),
    },
    contact: {
      error: contacts.error,
      options: contacts.items.map(({ id, name }) => ({ value: id, label: name })),
    },
    bank: {
      error: banks.error,
      options: banks.items.map((bank) => ({
        value: bank.id,
        label: `${bank.name} ··${bank.accountLast4}`,
      })),
    },
  };
  const payee = payees[form.counterpartyKind];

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
        steps={["Schedule", "Amount and payee", "Reminders"]}
        onStepChange={setStep}
        footer={
          <>
            {step > 1 && (
              <ActionButton onClick={() => setStep(step - 1)}>
                Back
              </ActionButton>
            )}
            {step < 3 ? (
              <ActionButton
                variant="solid"
                onClick={() => setStep(step + 1)}
                disabled={!form.title}
              >
                Next
              </ActionButton>
            ) : (
              <ActionButton
                variant="solid"
                onClick={save}
                disabled={saving || !form.title}
              >
                {saving ? "Saving…" : "Save"}
              </ActionButton>
            )}
          </>
        }
      >
        {error && <ErrorBanner>{error}</ErrorBanner>}

        {step === 1 && (
          <FormStack>
            <TextField
              label="Name"
              fullWidth
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <SelectField
              label="Frequency"
              fullWidth
              value={form.frequency}
              onValueChange={(value) => setForm({ ...form, frequency: value })}
              options={RECURRENCE_OPTIONS}
            />
            {form.frequency === "weekly" || form.frequency === "biweekly" ? (
              <SelectField
                label="Day of week"
                fullWidth
                value={form.frequencyDay || "1"}
                onValueChange={(value) =>
                  setForm({ ...form, frequencyDay: value })
                }
                options={[
                  "Sunday",
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                ].map((name, index) => ({
                  value: String(index + 1),
                  label: name,
                }))}
              />
            ) : form.frequency !== "daily" ? (
              <TextField
                label={dayLabel}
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
            <SelectField
              label="Amount"
              fullWidth
              value={form.amountMode}
              onValueChange={(value) => setForm({ ...form, amountMode: value })}
              options={AMOUNT_MODE_OPTIONS}
            />
            {form.amountMode === "fixed" && (
              <TextField
                label="Fixed amount (₹)"
                fullWidth
                value={form.fixedAmount}
                onChange={(e) =>
                  setForm({ ...form, fixedAmount: e.target.value })
                }
              />
            )}
            <SelectField
              label="Payee type"
              fullWidth
              value={form.counterpartyKind}
              onValueChange={(value) =>
                setForm({
                  ...form,
                  counterpartyKind: value,
                  counterpartyId: "",
                })
              }
              options={[
                { value: "", label: "None" },
                ...COUNTERPARTY_KIND_OPTIONS,
              ]}
            />
            {payee?.error && <ErrorBanner>{payee.error}</ErrorBanner>}
            {payee && (
              <EntityPicker
                label="Payee"
                value={form.counterpartyId}
                onChange={(v) => setForm({ ...form, counterpartyId: v })}
                options={payee.options}
                kind={form.counterpartyKind as "merchant" | "contact" | "bank"}
              />
            )}
            <div>
              <ActionButton
                variant="outline"
                onClick={() => setTagPickerOpen(true)}
              >
                {form.tagId ? "Change tag" : "Select tag"}
              </ActionButton>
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
            <SelectField
              label="Due reminder"
              fullWidth
              value={form.dueReminder}
              onValueChange={(value) =>
                setForm({ ...form, dueReminder: value })
              }
              options={REMINDER_OFFSET_OPTIONS}
            />
            <SelectField
              label="Stop reminder"
              fullWidth
              value={form.stopReminder}
              onValueChange={(value) =>
                setForm({ ...form, stopReminder: value })
              }
              options={REMINDER_OFFSET_OPTIONS}
            />
            <TextField
              label="Notes"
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
