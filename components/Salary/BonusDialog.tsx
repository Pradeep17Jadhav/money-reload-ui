"use client";

import { useState } from "react";
import GiftIcon from "uireload/icons/GiftOutlined";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  TextField,
} from "@/components/Elements";
import { BONUS_TYPE_LABELS, BONUS_TYPE_OPTIONS } from "@/constants/salary";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise, paiseToRupees, validateMoneyInput } from "@/helpers/money";
import { financialYearRange } from "@/sdk/finance/salary";
import { saveSalaryBonus } from "@/services/finance/salaries";
import { BonusType } from "@/types/contracts/enums.generated";
import type { Salary, SalaryBonus } from "@/types/SalaryTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  salary: Salary;
  /** The bonus to edit; without one, a new bonus is added. */
  bonus: SalaryBonus | null;
  onClose: () => void;
  onSaved: (salary: Salary) => void;
};

/** One bonus: what for, when it is paid, and how much before tax. */
const BonusDialog = ({ salary, bonus, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const { from, to } = financialYearRange(salary.financialYear);
  const today = todayAsDateOnly();
  const [type, setType] = useState<BonusType>(bonus?.type ?? BonusType.PERFORMANCE);
  const [label, setLabel] = useState(bonus?.label ?? "");
  const [date, setDate] = useState(
    bonus?.date ?? (today < from ? from : today > to ? to : today),
  );
  const [amount, setAmount] = useState(bonus ? String(paiseToRupees(bonus.amount)) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const money = validateMoneyInput(amount);

  const submit = async () => {
    const found: Record<string, string> = {};
    if (!isDateOnly(date) || date < from || date > to) {
      found.date = `Pick a day in ${salary.financialYear}.`;
    }
    if (money.error) found.amount = money.error;
    setErrors(found);
    setBanner(null);
    if (money.paise === undefined || Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      const answer = await saveSalaryBonus(
        authorisedRequest,
        salary.id,
        { type, label: label.trim() || null, date, amount: money.paise },
        bonus?.id,
      );
      onSaved(answer.salary);
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setErrors(copy.fields);
      setBanner(copy.banner);
      setIsSaving(false);
    }
  };

  return (
    <AppDialog
      open
      size="xs"
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="bonus-dialog"
    >
      <DialogTitle>{bonus ? "Edit bonus" : "Add bonus"}</DialogTitle>
      <DialogContent>
        <div className={formStyles.stack}>
          <DialogBanner message={banner} />
          <DialogPreview
            icon={<GiftIcon size="1.5rem" aria-hidden="true" />}
            title={label.trim() || BONUS_TYPE_LABELS[type]}
            subtitle={salary.employer}
            amount={money.paise === undefined ? undefined : formatPaise(money.paise)}
            facts={isDateOnly(date) ? [{ label: "Paid on", value: formatDateOnly(date) }] : []}
          />
          <SelectField
            disabled={isSaving}
            fullWidth
            label="Kind of bonus"
            onValueChange={(value) => setType(value as BonusType)}
            options={BONUS_TYPE_OPTIONS}
            value={type}
          />
          <div className={formStyles.pair}>
            <TextField
              data-testid="bonus-amount"
              disabled={isSaving}
              error={Boolean(errors.amount)}
              fullWidth
              helperText={errors.amount ?? "Before tax"}
              inputMode="decimal"
              label="Amount (₹)"
              onChange={(event) => setAmount(event.target.value)}
              value={amount}
            />
            <DateField
              data-testid="bonus-date"
              disabled={isSaving}
              error={Boolean(errors.date)}
              fullWidth
              helperText={errors.date}
              label="Paid on"
              onValueChange={setDate}
              value={date}
            />
          </div>
          <TextField
            disabled={isSaving}
            fullWidth
            label="Your name for it (optional)"
            maxLength={60}
            onChange={(event) => setLabel(event.target.value)}
            value={label}
          />
        </div>
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={onClose} disabled={isSaving}>
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => void submit()}
          disabled={isSaving}
          loading={isSaving}
        >
          {bonus ? "Save changes" : "Add bonus"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default BonusDialog;
