"use client";

import { useEffect, useState } from "react";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import EventRepeatOutlinedIcon from "uireload/icons/EventRepeatOutlined";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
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
  /** The form of the Subscriptions page: known services to pick from, and no category to choose. */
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
  const [title, setTitle] = useState(item?.title ?? "");
  const [requiresPayment, setRequiresPayment] = useState(item?.requiresPayment ?? true);
  const [amountMode, setAmountMode] = useState<AmountMode>(item?.amountMode ?? AmountMode.FIXED);
  const [amount, setAmount] = useState(item?.fixedAmount ? String(item.fixedAmount / 100) : "");
  const [frequency, setFrequency] = useState<string>(item?.frequency ?? "monthly");
  const [date, setDate] = useState(initialDate);
  const [hasBillDate, setHasBillDate] = useState(Boolean(item?.billDay));
  const [billDay, setBillDay] = useState(item?.billDay ? String(item.billDay) : "");
  const [category, setCategory] = useState<{
    tagId: TagId | null;
    subtagId: SubtagId | null;
  }>({
    tagId: item?.tagId ?? (isSubscription ? "subscriptions" : null),
    subtagId: item?.subtagId ?? null,
  });
  const [payeeKind, setPayeeKind] = useState<string>(item?.counterpartyKind ?? "");
  const [payeeId, setPayeeId] = useState(item?.counterpartyId ?? "");
  const [notes, setNotes] = useState(item?.notes ?? "");
  const [isPickingCategory, setIsPickingCategory] = useState(false);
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

  const isFixed = amountMode === AmountMode.FIXED;
  const canHaveBillDate = isMonthBased(frequency);
  const isRescheduled =
    item !== undefined && (date !== initialDate || frequency !== item.frequency);
  /** The due day asked for. A cycle on the 31st stays on it in a month that ends sooner. */
  const dueDay =
    item !== undefined && !isRescheduled
      ? item.frequencyDay
      : isDateOnly(date)
        ? frequencyDayOf(date, frequency)
        : null;
  const billDate =
    canHaveBillDate && hasBillDate && billDay && isDateOnly(date)
      ? billDateFor(date, Number(billDay), dueDay)
      : null;

  const look = categoryLook(category.tagId, category.subtagId);
  const CategoryIcon = look?.icon ?? EventRepeatOutlinedIcon;
  const preset = getSubscriptionPreset(title.trim());
  const logo = category.tagId === "subscriptions" ? preset?.iconUrl : undefined;
  const money = validateMoneyInput(amount);

  const pick = (key: string) => {
    const choice = QUICK_PICKS.find((other) => other.title === key);
    if (!choice) return;
    // A name typed by hand is kept.
    if (!title.trim() || QUICK_PICKS.some((other) => other.title === title)) setTitle(choice.title);
    setCategory({ tagId: choice.tagId, subtagId: choice.subtagId });
    if (!amount) setAmountMode(choice.isVariable ? AmountMode.VARIABLE : AmountMode.FIXED);
  };

  const save = async () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Enter a name.";
    if (requiresPayment && isFixed && money.error) next.amount = money.error;
    if (!isDateOnly(date)) next.date = "Choose a date.";
    setErrors(next);
    setBanner(null);
    const areAlertsRight = dues.validate();
    if (Object.keys(next).length > 0 || !areAlertsRight) return;

    const payload = {
      title: title.trim(),
      frequency: frequency as RecurrenceFrequency,
      // An item starts over from a new date, so that no date of the old schedule turns up as unpaid.
      ...(item === undefined || isRescheduled ? { anchorDate: date, frequencyDay: dueDay } : {}),
      billDay: canHaveBillDate && hasBillDate ? Number(billDay) : null,
      requiresPayment,
      amountMode: requiresPayment ? amountMode : AmountMode.VARIABLE,
      fixedAmount: requiresPayment && isFixed ? (money.paise ?? null) : null,
      counterpartyKind: payeeId ? (payeeKind as CounterpartyKind) : null,
      counterpartyId: payeeId || null,
      tagId: category.tagId,
      subtagId: (isSubscription && preset?.subtagId) || category.subtagId,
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
                <CategoryIcon size="1.5rem" aria-hidden="true" />
              )
            }
            title={title.trim() || (isSubscription ? "New subscription" : "New item")}
            subtitle={FREQUENCY_OPTIONS.find(({ value }) => value === frequency)?.label}
            amount={isFixed ? formatPaise(money.paise ?? 0) : "Varies"}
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
              options={[
                { value: "paid", label: "It is paid" },
                { value: "nothing", label: "Nothing to pay" },
              ]}
              value={requiresPayment ? "paid" : "nothing"}
              onChange={(value) => setRequiresPayment(value === "paid")}
            />
            {requiresPayment && (
              <>
              <SegmentedTabs
                fullWidth
                ariaLabel="Amount"
                options={[
                  { value: AmountMode.FIXED, label: "Same amount" },
                  { value: AmountMode.VARIABLE, label: "Changes each time" },
                ]}
                value={amountMode}
                onChange={(value) => setAmountMode(value as AmountMode)}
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
              </>
            )}
          </div>
          <div className={dialogStyles.stack}>
            <div className={dialogStyles.pair}>
              <SelectField
                fullWidth
                label="Repeats"
                value={frequency}
                onValueChange={setFrequency}
                options={FREQUENCY_OPTIONS}
                disabled={isSaving}
                data-testid="recurring-frequency"
              />
              <DateField
                fullWidth
                label="Next due date"
                value={date}
                onValueChange={setDate}
                error={!!errors.date}
                helperText={errors.date}
                disabled={isSaving}
              />
            </div>
            {isRescheduled && (
              <p className={dialogStyles.hint}>
                The new schedule starts on this date. Earlier unpaid dates leave Tasks, and payments
                stay.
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
                className={styles.category}
                startIcon={<CategoryIcon />}
                disabled={isSaving}
                onClick={() => setIsPickingCategory(true)}
              >
                {look?.label ?? "Choose a category"}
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
          open={isPickingCategory}
          onClose={() => setIsPickingCategory(false)}
          value={category}
          onChange={setCategory}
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
