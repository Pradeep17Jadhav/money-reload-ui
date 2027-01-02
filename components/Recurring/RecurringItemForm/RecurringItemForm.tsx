"use client";

import { useEffect, useState } from "react";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import EventRepeatOutlinedIcon from "uireload/icons/EventRepeatOutlined";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  MonthField,
  SelectField,
  TextField,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import QuickPicks from "@/components/Common/AppDialog/QuickPicks";
import EntityPicker from "@/components/Common/EntityPicker/EntityPicker";
import type { EntityOption } from "@/components/Common/EntityPicker/EntityPicker";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import TagPicker from "@/components/Common/TagPicker/TagPicker";
import ToggleRow from "@/components/Common/ToggleRow/ToggleRow";
import DueSettingsSection from "@/components/Dues/DueSettingsSection";
import { reminderAlerts } from "@/components/Dues/dueAlerts";
import { QUICK_PICKS, categoryLook } from "@/components/Recurring/recurringHelpers";
import { REPEAT_OPTIONS } from "@/constants/dues";
import { COUNTERPARTY_KIND_OPTIONS } from "@/constants/records";
import { SUBSCRIPTION_PRESETS, getSubscriptionPreset } from "@/constants/subscriptions";
import type { SubtagId, TagId } from "@/constants/tags";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { forgetCached } from "@/helpers/localCache";
import { formatPaise, validateMoneyInput } from "@/helpers/money";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { useDueSettings } from "@/hooks/Finance/useDueSettings";
import { billDateFor, frequencyDayOf, isMonthBased, ordinal } from "@/sdk/finance/recurring";
import { createRecurringItem, updateRecurringItem } from "@/services/finance/recurring";
import { listBanks, listContacts, listMerchants } from "@/services/finance/records";
import { AmountMode, ReminderOffset } from "@/types/FinanceTypes";
import type {
  Bank,
  Contact,
  CounterpartyKind,
  Merchant,
  RecurrenceFrequency,
  RecurringItem,
} from "@/types/FinanceTypes";

import dialogStyles from "@/components/Common/AppDialog/DialogForm.module.css";
import styles from "./RecurringItemForm.module.css";

type Props = {
  /** The item being edited. Without one the dialog adds one. */
  item?: RecurringItem;
  /** The form of the Subscriptions page: known services to pick from, and no tag to choose. */
  isSubscription?: boolean;
  onClose: () => void;
  /** Called once the item and its Tasks settings are saved, with what there is to say about them. */
  onSaved: (item: RecurringItem, notice: string | null) => void;
};

const FREQUENCY_OPTIONS = REPEAT_OPTIONS.filter(({ value }) => value !== "");

const ITEM_PICKS = QUICK_PICKS.map(({ title, tagId, subtagId }) => {
  const Icon = categoryLook(tagId, subtagId)?.icon;

  return { key: title, label: title, icon: Icon && <Icon /> };
});

const SUBSCRIPTION_PICKS = SUBSCRIPTION_PRESETS.map(({ name, iconUrl }) => ({
  key: name,
  label: name,
  icon: iconUrl && <img src={iconUrl} alt="" width={16} height={16} />,
}));

/** No payment is `requiresPayment: false`; the other two are the amount modes. */
const NO_PAYMENT = "none";

const PAYMENT_OPTIONS = [
  { value: AmountMode.FIXED, label: "Same amount" },
  { value: AmountMode.VARIABLE, label: "Changes each time" },
  { value: NO_PAYMENT, label: "No payment" },
];

/** From 1 for Sunday, as `frequencyDay` counts them. */
const WEEKDAY_OPTIONS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
  (label, index) => ({ value: String(index + 1), label }),
);

/**
 * The day a schedule is counted from: the first of its start month. A daily or weekly cycle that
 * starts this month begins today, so that it does not open with days already missed.
 */
const anchorFor = (startMonth: string, frequency: string): string => {
  const today = todayAsDateOnly();

  return !isMonthBased(frequency) && startMonth === today.slice(0, 7) ? today : `${startMonth}-01`;
};

/** The first due date of a schedule that starts on `anchor`. */
const firstDueDate = (anchor: string, frequency: string, dueDay: number | null): string => {
  const [year, month, day] = anchor.split("-").map(Number);
  if (isMonthBased(frequency)) {
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();

    return `${anchor.slice(0, 8)}${String(Math.min(dueDay ?? 1, last)).padStart(2, "0")}`;
  }
  if (dueDay === null) return anchor;
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(day + ((dueDay - 1 - date.getUTCDay() + 7) % 7));

  return date.toISOString().slice(0, 10);
};

const DAY_OPTIONS = Array.from({ length: 31 }, (_, index) => ({
  value: String(index + 1),
  label: `${ordinal(index + 1)} of the month`,
}));

/** A bill is usually out about a week before it is due. */
const usualBillDay = (dueDate: string): string => {
  const day = Number(dueDate.slice(8)) - 7;

  return String(day > 0 ? day : day + 30);
};

/** Adds or edits a recurring item, all on one page. */
const RecurringItemForm = ({ item, isSubscription = false, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const initialDate = item?.nextDueDate ?? todayAsDateOnly();
  const initialFrequency = item?.frequency ?? "monthly";
  const initialDueDay = String(item?.frequencyDay ?? frequencyDayOf(initialDate, initialFrequency) ?? "");
  const initialStartMonth = (item?.anchorDate ?? todayAsDateOnly()).slice(0, 7);
  const [title, setTitle] = useState(item?.title ?? "");
  const [requiresPayment, setRequiresPayment] = useState(item?.requiresPayment ?? true);
  const [amountMode, setAmountMode] = useState<AmountMode>(item?.amountMode ?? AmountMode.FIXED);
  const [amount, setAmount] = useState(item?.fixedAmount ? String(item.fixedAmount / 100) : "");
  const [frequency, setFrequency] = useState<string>(item?.frequency ?? "monthly");
  const [dueDayText, setDueDayText] = useState(initialDueDay);
  const [startMonth, setStartMonth] = useState(initialStartMonth);
  const [isEssential, setIsEssential] = useState(item?.isEssential ?? false);
  const [hasBillDate, setHasBillDate] = useState(Boolean(item?.billDay));
  const [billDay, setBillDay] = useState(item?.billDay ? String(item.billDay) : "");
  const [tag, setTag] = useState<{
    tagId: TagId | null;
    subtagId: SubtagId | null;
  }>({
    tagId: item?.tagId ?? (isSubscription ? "subscriptions" : null),
    subtagId: item?.subtagId ?? null,
  });
  const [payeeKind, setPayeeKind] = useState<string>(item?.counterpartyKind ?? "");
  const [payeeId, setPayeeId] = useState(item?.counterpartyId ?? "");
  const [notes, setNotes] = useState(item?.notes ?? "");
  const [isPickingTag, setIsPickingTag] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const dues = useDueSettings("recurring");
  const openDues = dues.open;
  const itemId = item?.id ?? null;
  const dueReminder = item?.dueReminder ?? ReminderOffset.NEVER;
  useEffect(() => {
    void openDues(itemId, reminderAlerts(dueReminder));
  }, [dueReminder, itemId, openDues]);

  const merchants = useCachedList<Merchant>("payeeMerchants", (request) =>
    listMerchants(request, { limit: 100 }),
  );
  const contacts = useCachedList<Contact>("payeeContacts", (request) =>
    listContacts(request, { limit: 100 }),
  );
  const banks = useCachedList<Bank>("banks", (request) => listBanks(request, { limit: 100 }));
  const payees: Record<string, { error: string | null; options: EntityOption[] }> = {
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
  const payee = payees[payeeKind];

  const isFixed = requiresPayment && amountMode === AmountMode.FIXED;
  const canHaveBillDate = isMonthBased(frequency);
  const isRescheduled =
    item !== undefined &&
    (dueDayText !== initialDueDay || startMonth !== initialStartMonth || frequency !== item.frequency);
  const dueDayOptions = isMonthBased(frequency)
    ? DAY_OPTIONS
    : frequency === "daily"
      ? []
      : WEEKDAY_OPTIONS;
  const dueDay = frequency === "daily" ? null : Number(dueDayText);
  // A schedule that is changed starts no earlier than this month: its old dates are not reopened.
  const newStartMonth =
    item !== undefined && startMonth === initialStartMonth && startMonth < todayAsDateOnly().slice(0, 7)
      ? todayAsDateOnly().slice(0, 7)
      : startMonth;
  const anchorDate = /^\d{4}-\d{2}$/.test(newStartMonth) ? anchorFor(newStartMonth, frequency) : null;
  const date =
    item !== undefined && !isRescheduled
      ? (item.nextDueDate ?? "")
      : anchorDate
        ? firstDueDate(anchorDate, frequency, dueDay)
        : "";
  const billDate =
    canHaveBillDate && hasBillDate && billDay && isDateOnly(date)
      ? billDateFor(date, Number(billDay), dueDay)
      : null;

  const changeFrequency = (next: string) => {
    setFrequency(next);
    // A weekday and a day of the month are not the same kind of number.
    if (isMonthBased(next) !== isMonthBased(frequency) || frequency === "daily") {
      setDueDayText(String(frequencyDayOf(todayAsDateOnly(), next) ?? ""));
    }
  };

  const changePayment = (value: string) => {
    setRequiresPayment(value !== NO_PAYMENT);
    if (value !== NO_PAYMENT) setAmountMode(value as AmountMode);
  };

  const look = categoryLook(tag.tagId, tag.subtagId);
  const TagIcon = look?.icon ?? EventRepeatOutlinedIcon;
  const preset = getSubscriptionPreset(title.trim());
  const logo = tag.tagId === "subscriptions" ? preset?.iconUrl : undefined;
  const money = validateMoneyInput(amount);

  const pick = (key: string) => {
    const choice = QUICK_PICKS.find((other) => other.title === key);
    if (!choice) return;
    // A name typed by hand is kept.
    if (!title.trim() || QUICK_PICKS.some((other) => other.title === title)) setTitle(choice.title);
    setTag({ tagId: choice.tagId, subtagId: choice.subtagId });
    if (!amount) setAmountMode(choice.isVariable ? AmountMode.VARIABLE : AmountMode.FIXED);
  };

  const save = async () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Enter a name.";
    if (isFixed && money.error) next.amount = money.error;
    if (!anchorDate) next.startMonth = "Choose a month.";
    setErrors(next);
    setBanner(null);
    const areAlertsRight = dues.validate();
    if (Object.keys(next).length > 0 || !areAlertsRight) return;

    const payload = {
      title: title.trim(),
      frequency: frequency as RecurrenceFrequency,
      // An item starts over on a new schedule, so that no date of the old one turns up as unpaid.
      ...(anchorDate && (item === undefined || isRescheduled)
        ? { anchorDate, frequencyDay: dueDay }
        : {}),
      billDay: canHaveBillDate && hasBillDate ? Number(billDay) : null,
      requiresPayment,
      amountMode: requiresPayment ? amountMode : AmountMode.VARIABLE,
      fixedAmount: isFixed ? (money.paise ?? null) : null,
      isEssential: requiresPayment && isEssential,
      counterpartyKind: payeeId ? (payeeKind as CounterpartyKind) : null,
      counterpartyId: payeeId || null,
      tagId: tag.tagId,
      subtagId: (isSubscription && preset?.subtagId) || tag.subtagId,
      // The older single reminder counts only while there are no alerts, so none clears it.
      dueReminder:
        dues.status === "ready" && dues.draft.drafts.length === 0
          ? ReminderOffset.NEVER
          : dueReminder,
      notes: notes.trim() || null,
    };

    setIsSaving(true);
    try {
      const saved = item
        ? await updateRecurringItem(authorisedRequest, item.id, payload)
        : await createRecurringItem(authorisedRequest, payload);
      const notice = await dues.save(saved.id);
      forgetCached("recurringItems");
      onSaved(saved, notice);
    } catch (thrown) {
      setBanner(getAuthErrorCopy(thrown).banner);
      setIsSaving(false);
    }
  };

  return (
    <AppDialog
      open
      size="md"
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="recurring-item-form"
    >
      <DialogTitle>
        {item ? "Edit" : "Add"} {isSubscription ? "subscription" : "recurring item"}
      </DialogTitle>
      <DialogContent>
        <DialogBanner message={banner} />
        <div className={dialogStyles.columns}>
          <DialogPreview
            testId="recurring-preview"
            icon={
              logo ? (
                <img src={logo} alt="" width={26} height={26} />
              ) : (
                <TagIcon size="1.5rem" aria-hidden="true" />
              )
            }
            title={title.trim() || (isSubscription ? "New subscription" : "New item")}
            subtitle={FREQUENCY_OPTIONS.find(({ value }) => value === frequency)?.label}
            amount={!requiresPayment ? undefined : isFixed ? formatPaise(money.paise ?? 0) : "Varies"}
            facts={[
              ...(billDate ? [{ label: "Bill comes", value: formatDateOnly(billDate) }] : []),
              ...(isDateOnly(date) ? [{ label: "Payment due", value: formatDateOnly(date) }] : []),
            ]}
          />

          {!item && (
            <QuickPicks
              label={isSubscription ? "Popular subscriptions" : "Common items"}
              options={isSubscription ? SUBSCRIPTION_PICKS : ITEM_PICKS}
              value={title}
              onPick={isSubscription ? setTitle : pick}
              disabled={isSaving}
            />
          )}

          <div className={dialogStyles.stack}>
            <TextField
              fullWidth
              label="Name"
              placeholder={isSubscription ? "Netflix" : "Airtel postpaid"}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              error={!!errors.title}
              helperText={errors.title}
              disabled={isSaving}
              maxLength={150}
              data-testid="recurring-title"
            />
            <SegmentedTabs
              fullWidth
              ariaLabel="Payment"
              options={PAYMENT_OPTIONS}
              value={requiresPayment ? amountMode : NO_PAYMENT}
              onChange={changePayment}
            />
            {isFixed && (
              <TextField
                fullWidth
                type="number"
                label="Amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                error={!!errors.amount}
                helperText={errors.amount}
                disabled={isSaving}
                startAdornment={<CurrencyRupeeIcon size="1.25rem" />}
                step="0.01"
                min={0}
                data-testid="recurring-amount"
              />
            )}
            {requiresPayment && (
              <ToggleRow
                label="Essential"
                description="Each payment is recorded as essential spending."
                checked={isEssential}
                onChange={() => setIsEssential(!isEssential)}
              />
            )}
          </div>
          <div className={dialogStyles.stack}>
            <div className={dialogStyles.pair}>
              <SelectField
                fullWidth
                label="Repeats"
                value={frequency}
                onValueChange={changeFrequency}
                options={FREQUENCY_OPTIONS}
                disabled={isSaving}
                data-testid="recurring-frequency"
              />
              {dueDayOptions.length > 0 && (
                <SelectField
                  fullWidth
                  label="Due day"
                  value={dueDayText}
                  onValueChange={setDueDayText}
                  options={dueDayOptions}
                  disabled={isSaving}
                  data-testid="recurring-due-day"
                />
              )}
              <MonthField
                fullWidth
                label="Start month (optional)"
                value={startMonth}
                onValueChange={(value) => setStartMonth(value || todayAsDateOnly().slice(0, 7))}
                invalid={!!errors.startMonth}
                helperText={errors.startMonth}
                disabled={isSaving}
              />
            </div>
            {isRescheduled && (
              <p className={dialogStyles.hint}>
                The new schedule starts with the date shown above. Earlier unpaid dates leave Tasks,
                and payments stay.
              </p>
            )}
            {canHaveBillDate && (
              <div className={styles.billDate}>
                <ToggleRow
                  label="Bill comes on another date"
                  description="Such as a postpaid bill made on the 3rd and due on the 10th. Tasks shows both."
                  checked={hasBillDate}
                  onChange={() => {
                    setHasBillDate(!hasBillDate);
                    if (!billDay)
                      setBillDay(usualBillDay(isDateOnly(date) ? date : todayAsDateOnly()));
                  }}
                />
                {hasBillDate && (
                  <SelectField
                    fullWidth
                    label="Bill date"
                    value={billDay}
                    onValueChange={setBillDay}
                    options={DAY_OPTIONS}
                    disabled={isSaving}
                    data-testid="recurring-bill-day"
                  />
                )}
              </div>
            )}
            {!isSubscription && (
              <ActionButton
                variant="outline"
                className={styles.tag}
                startIcon={<TagIcon />}
                disabled={isSaving}
                onClick={() => setIsPickingTag(true)}
              >
                {look?.label ?? "Choose a tag"}
              </ActionButton>
            )}
          </div>

          <MoreOptions
            label="Payee, notes, colour and alerts"
            hasError={Object.keys(dues.errors).length > 0}
          >
            <div className={dialogStyles.stack}>
              <SelectField
                fullWidth
                label="Payee type"
                value={payeeKind}
                onValueChange={(value) => {
                  setPayeeKind(value);
                  setPayeeId("");
                }}
                options={[{ value: "", label: "None" }, ...COUNTERPARTY_KIND_OPTIONS]}
                disabled={isSaving}
              />
              {payee?.error && <DialogBanner message={payee.error} />}
              {payee && (
                <EntityPicker
                  label="Payee"
                  value={payeeId}
                  onChange={setPayeeId}
                  options={payee.options}
                  kind={payeeKind as "merchant" | "contact" | "bank"}
                />
              )}
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                disabled={isSaving}
              />
            </div>
            <DueSettingsSection form={dues} disabled={isSaving} />
          </MoreOptions>
        </div>
        <TagPicker
          open={isPickingTag}
          onClose={() => setIsPickingTag(false)}
          value={tag}
          onChange={setTag}
        />
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={onClose} disabled={isSaving}>
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => void save()}
          disabled={isSaving}
          loading={isSaving}
          data-testid="recurring-save"
        >
          {item ? "Save changes" : "Add"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default RecurringItemForm;
