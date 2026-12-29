"use client";

import { useState } from "react";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise, paiseToRupees, validateMoneyInput } from "@/helpers/money";
import { saveGoldSetting } from "@/services/finance/gold";
import type { GoldPortfolio, GoldRate } from "@/types/GoldTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  rate: GoldRate;
  onClose: () => void;
  onSaved: (portfolio: GoldPortfolio) => void;
};

/** The user's own rate or import duty, in place of the worked-out rate. Empty goes back to it. */
const GoldRateDialog = ({ rate, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [ownRate, setOwnRate] = useState(
    rate.ownRate === null ? "" : String(paiseToRupees(rate.ownRate)),
  );
  const [duty, setDuty] = useState(
    rate.ownDutyPercent === null ? "" : String(rate.ownDutyPercent),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    const money = ownRate.trim() ? validateMoneyInput(ownRate) : { paise: null };
    const percent = duty.trim() ? Number(duty) : null;
    const found = {
      ...("error" in money && money.error ? { ownRate: money.error } : {}),
      ...(percent !== null && !(percent >= 0 && percent <= 100)
        ? { ownDutyPercent: "Enter a percentage from 0 to 100." }
        : {}),
    };
    setErrors(found);
    setBanner(null);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      onSaved(
        await saveGoldSetting(authorisedRequest, {
          ownRate: money.paise ?? null,
          ownDutyPercent: percent,
        }),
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
      size="xs"
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="gold-rate-dialog"
    >
      <DialogTitle>Gold rate</DialogTitle>
      <DialogContent>
        <div className={formStyles.stack}>
          <DialogBanner message={banner} />
          <p className={formStyles.hint}>
            Use the rate your jeweller or city quotes. Leave a field empty to go back to the
            worked-out rate.
          </p>
          <TextField
            data-testid="gold-own-rate"
            disabled={isSaving}
            error={Boolean(errors.ownRate)}
            fullWidth
            helperText={
              errors.ownRate ??
              (rate.market
                ? `Worked out: ${formatPaise(rate.market.perGram)}. Before GST.`
                : "Before GST.")
            }
            inputMode="decimal"
            label="24K rate per gram (₹)"
            onChange={(event) => setOwnRate(event.target.value)}
            value={ownRate}
          />
          <TextField
            disabled={isSaving}
            error={Boolean(errors.ownDutyPercent)}
            fullWidth
            helperText={
              errors.ownDutyPercent ??
              `Used by the worked-out rate. ${rate.usualDutyPercent}% unless you change it.`
            }
            inputMode="decimal"
            label="Import duty (%)"
            onChange={(event) => setDuty(event.target.value)}
            value={duty}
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
          Save
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default GoldRateDialog;
