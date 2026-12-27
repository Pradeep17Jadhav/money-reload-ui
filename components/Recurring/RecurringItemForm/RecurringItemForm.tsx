"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ActionButton, SelectField, TextField } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import DueSettingsSection from "@/components/Dues/DueSettingsSection";
import { reminderAlerts } from "@/components/Dues/dueAlerts";
import { useDueSettings } from "@/hooks/Finance/useDueSettings";
import { forgetCached } from "@/helpers/localCache";
import { PATHS } from "@/constants/path";
import StepShell from "@/components/Common/StepShell/StepShell";
import { EmptyState, ErrorBanner, FormStack } from "@/components/Workspace";

import styles from "./RecurringItemForm.module.css";
import TagPicker from "@/components/Common/TagPicker/TagPicker";
import EntityPicker from "@/components/Common/EntityPicker/EntityPicker";
import type { EntityOption } from "@/components/Common/EntityPicker/EntityPicker";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { listBanks, listContacts, listMerchants } from "@/services/finance/records";
import type { Bank, Contact, Merchant, RecurringItem } from "@/types/FinanceTypes";
import {
  REMINDER_OFFSET_OPTIONS,
  AMOUNT_MODE_OPTIONS,
  COUNTERPARTY_KIND_OPTIONS,
  RECURRENCE_OPTIONS,
} from "@/constants/records";
import { createRecurringItem, updateRecurringItem } from "@/services/finance/recurring";

type Props = {
  /** The item being edited. Without one the form adds one. */
  item?: RecurringItem;
};

/** The step-by-step form of a recurring item, for a new one and for editing. */
const RecurringItemForm = ({ item }: Props) => {
  const { authorisedRequest } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [tagPickerOpen, setTagPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: item?.title ?? "",
    frequency: (item?.frequency ?? "monthly") as string,
    frequencyDay: item?.frequencyDay ? String(item.frequencyDay) : "",
    amountMode: (item?.amountMode ?? "fixed") as string,
    fixedAmount: item?.fixedAmount ? String(item.fixedAmount / 100) : "",
    counterpartyKind: (item?.counterpartyKind ?? "") as string,
    counterpartyId: item?.counterpartyId ?? "",
    tagId: (item?.tagId ?? null) as string | null,
    subtagId: (item?.subtagId ?? null) as string | null,
    stopReminder: (item?.stopReminder ?? "never") as string,
    notes: item?.notes ?? "",
  });
  const dues = useDueSettings("recurring");
  const openDues = dues.open;
  const itemId = item?.id ?? null;
  const dueReminder = item?.dueReminder ?? "never";

  useEffect(() => {
    void openDues(itemId, reminderAlerts(dueReminder));
  }, [dueReminder, itemId, openDues]);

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

  const isWeekly = form.frequency === "weekly" || form.frequency === "biweekly";
  const dayLabel =
    form.frequency === "weekly" || form.frequency === "biweekly"
      ? "Day of week (1-7)"
      : form.frequency === "daily"
        ? "Not applicable"
        : "Day of month (1-31)";

  const leaveTo = item ? `/recurring/${item.id}` : PATHS.RECURRING_ITEMS;

  const save = async () => {
    if (!dues.validate()) return;
    setSaving(true);
    setError(null);
    // A cleared field has to be said when editing; a new item simply leaves it out.
    const blank = item ? null : undefined;
    try {
      const isFixed = form.amountMode === "fixed" && form.fixedAmount;
      const payload = {
        title: form.title,
        frequency: form.frequency,
        frequencyDay:
          form.frequency === "daily"
            ? blank
            : Number(form.frequencyDay || (isWeekly ? "1" : "")) || blank,
        amountMode: form.amountMode,
        fixedAmount: isFixed ? Math.round(Number(form.fixedAmount) * 100) : blank,
        counterpartyKind: form.counterpartyKind || blank,
        counterpartyId: form.counterpartyId || blank,
        tagId: form.tagId ?? blank,
        subtagId: form.subtagId ?? blank,
        // The older single reminder counts only while there are no alerts, so none clears it.
        dueReminder:
          dues.status === "ready" && dues.draft.drafts.length === 0 ? "never" : dueReminder,
        stopReminder: form.stopReminder,
        notes: form.notes || blank,
      } as never;
      const saved = item
        ? await updateRecurringItem(authorisedRequest, item.id, payload)
        : await createRecurringItem(authorisedRequest, payload);
      const notice = await dues.save(saved.id);
      forgetCached("recurringItems");
      forgetCached(`recurringItem::${saved.id}`);
      // It is saved by now, so there is only something to read before leaving.
      if (notice) setSavedNotice(notice);
      else router.push(leaveTo);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (savedNotice) {
    return (
      <EmptyState
        title={`${form.title} is saved`}
        message={savedNotice.replace(/^Saved\. /, "")}
        action={
          <ActionButton variant="solid" as={Link} href={leaveTo}>
            Done
          </ActionButton>
        }
      />
    );
  }

  return (
    <>
      <StepShell
        title={item ? "Edit recurring item" : "New recurring expense"}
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
                {form.tagId ? "Change category" : "Select category"}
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
            <DueSettingsSection form={dues} disabled={saving} />
          </FormStack>
        )}
      </StepShell>
    </>
  );
};

export default RecurringItemForm;
