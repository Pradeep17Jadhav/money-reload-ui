"use client";

import { useState } from "react";
import classnames from "classnames";
import UmbrellaIcon from "uireload/icons/UmbrellaOutlined";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  MonthField,
  TextField,
} from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, formatMonthOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise, paiseToRupees, validateMoneyInput } from "@/helpers/money";
import { savePfBalance } from "@/services/finance/providentFund";
import type { PfAccount, PfBalance } from "@/types/ProvidentFundTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  /** The balance to edit; without one, a new balance is added. */
  balance: PfBalance | null;
  onClose: () => void;
  onSaved: (account: PfAccount) => void;
};

type Share = "employee" | "employer" | "pension";

const SHARES: { name: Share; label: string; helper: string }[] = [
  { name: "employee", label: "Employee share (₹)", helper: "Yours, with interest" },
  { name: "employer", label: "Employer share (₹)", helper: "With interest" },
  { name: "pension", label: "Pension contribution (₹)", helper: "The EPS column" },
];

/** The month before the one a day is in. */
const monthBefore = (day: string): string => {
  const [year, month] = day.split("-").map(Number);
  return month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, "0")}`;
};

/** A balance copied from the EPF passbook, share by share. */
const PfBalanceDialog = ({ balance, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const today = todayAsDateOnly();
  const [asOf, setAsOf] = useState(balance?.asOf ?? today);
  const [shares, setShares] = useState<Record<Share, string>>({
    employee: balance ? String(paiseToRupees(balance.employee)) : "",
    employer: balance ? String(paiseToRupees(balance.employer)) : "",
    pension: balance ? String(paiseToRupees(balance.pension)) : "",
  });
  /** `null` follows the date. */
  const [includedUpTo, setIncludedUpTo] = useState(balance?.includedUpTo ?? null);
  const [notes, setNotes] = useState(balance?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isDate = isDateOnly(asOf);
  const upTo = includedUpTo ?? monthBefore(isDate ? asOf : today);
  const amounts = SHARES.map(({ name }) =>
    // Someone may have no pension part, or no employer part yet.
    validateMoneyInput(shares[name] || (name === "employee" ? "" : "0"), { allowZero: true }),
  );
  const [employee, employer, pension] = amounts.map(({ paise }) => paise ?? 0);

  const submit = async () => {
    const found: Record<string, string> = {};
    if (!isDate || asOf > today) found.asOf = "Pick the day of the balance, up to today.";
    if (isDate && upTo > asOf.slice(0, 7)) {
      found.includedUpTo = "This cannot be after the day of the balance.";
    }
    amounts.forEach(({ error }, index) => {
      if (error) found[SHARES[index].name] = error;
    });
    setErrors(found);
    setBanner(null);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      onSaved(
        await savePfBalance(
          authorisedRequest,
          { asOf, employee, employer, pension, includedUpTo: upTo, notes: notes.trim() || null },
          balance?.id,
        ),
      );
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
      size="md"
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="pf-balance-dialog"
    >
      <DialogTitle>{balance ? "Edit PF balance" : "Add PF balance"}</DialogTitle>
      <DialogContent>
        <div className={formStyles.columns}>
          <DialogBanner message={banner} />
          <DialogPreview
            icon={<UmbrellaIcon size="1.5rem" aria-hidden="true" />}
            title="PF balance"
            subtitle={isDate ? `On ${formatDateOnly(asOf)}` : undefined}
            amount={formatPaise(employee + employer)}
            facts={pension > 0 ? [{ label: "Pension, apart", value: formatPaise(pension) }] : []}
          />
          <p className={formStyles.hint}>
            Copy the closing balance from your EPF passbook. From this day on, the page adds the PF
            of your saved salary and the interest.
          </p>
          <div className={classnames(formStyles.pair, formStyles.wide)}>
            <DateField
              data-testid="pf-as-of"
              disabled={isSaving}
              error={Boolean(errors.asOf)}
              fullWidth
              helperText={errors.asOf}
              label="Balance on"
              onValueChange={setAsOf}
              value={asOf}
            />
            {SHARES.map(({ name, label, helper }) => (
              <div key={name}>
                <TextField
                  data-testid={`pf-${name}`}
                  disabled={isSaving}
                  error={Boolean(errors[name])}
                  fullWidth
                  helperText={errors[name] ?? helper}
                  inputMode="decimal"
                  label={label}
                  onChange={(event) =>
                    setShares((current) => ({ ...current, [name]: event.target.value }))
                  }
                  value={shares[name]}
                />
              </div>
            ))}
          </div>
          <MoreOptions
            label={`Includes salaries up to ${formatMonthOnly(upTo)}`}
            hasError={Boolean(errors.includedUpTo)}
          >
            <MonthField
              disabled={isSaving}
              fullWidth
              helperText={
                errors.includedUpTo ??
                "The last salary month whose PF is in the passbook. It usually arrives a month later."
              }
              invalid={Boolean(errors.includedUpTo)}
              label="Last salary month in it"
              onValueChange={(month) => setIncludedUpTo(month || null)}
              value={upTo}
            />
            <TextField
              disabled={isSaving}
              fullWidth
              label="Notes"
              maxLength={500}
              minRows={2}
              multiline
              onChange={(event) => setNotes(event.target.value)}
              value={notes}
            />
          </MoreOptions>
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
          {balance ? "Save changes" : "Add balance"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default PfBalanceDialog;
