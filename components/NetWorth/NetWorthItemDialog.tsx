"use client";

import { useState } from "react";
import ScalesIcon from "uireload/icons/ScalesOutlined";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import QuickPicks from "@/components/Common/AppDialog/QuickPicks";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@/components/Elements";
import { isDebtKind, NET_WORTH_KIND_LABELS, netWorthKinds } from "@/constants/netWorth";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise, paiseToRupees, validateMoneyInput } from "@/helpers/money";
import { saveNetWorthItem } from "@/services/finance/netWorth";
import { NetWorthKind } from "@/types/contracts/enums.generated";
import type { NetWorthItem, NetWorthRecord } from "@/types/NetWorthTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  /** The item to edit; without one, a new item is added. */
  item: NetWorthItem | null;
  onClose: () => void;
  onSaved: (record: NetWorthRecord) => void;
};

const SIDES = [
  { value: "asset", label: "I own it" },
  { value: "debt", label: "I owe it" },
];

/** Something owned or owed that no other page keeps, and what it is worth on a day. */
const NetWorthItemDialog = ({ item, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const today = todayAsDateOnly();
  const [kind, setKind] = useState<NetWorthKind>(item?.kind ?? NetWorthKind.BANK_BALANCE);
  const [name, setName] = useState(item?.name ?? "");
  const [value, setValue] = useState(item ? String(paiseToRupees(item.value)) : "");
  // An edit is most often a new value, so it is dated today unless the user says otherwise.
  const [asOf, setAsOf] = useState(today);
  const [notes, setNotes] = useState(item?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isDebt = isDebtKind(kind);
  const amount = validateMoneyInput(value, { allowZero: true });

  const submit = async () => {
    const found = {
      ...(name.trim() ? {} : { name: "Enter a name." }),
      ...(amount.error ? { value: amount.error } : {}),
      ...(isDateOnly(asOf) && asOf <= today ? {} : { asOf: "Pick a day up to today." }),
    };
    setErrors(found);
    setBanner(null);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      onSaved(
        await saveNetWorthItem(
          authorisedRequest,
          { kind, name: name.trim(), value: amount.paise ?? 0, asOf, notes: notes.trim() || null },
          item?.id,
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
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="net-worth-dialog"
    >
      <DialogTitle>{item ? "Edit item" : "Add an item"}</DialogTitle>
      <DialogContent>
        <div className={formStyles.stack}>
          <DialogBanner message={banner} />
          <DialogPreview
            icon={<ScalesIcon size="1.5rem" aria-hidden="true" />}
            title={name.trim() || NET_WORTH_KIND_LABELS[kind]}
            subtitle={isDateOnly(asOf) ? `On ${formatDateOnly(asOf)}` : undefined}
            amount={formatPaise(amount.paise ?? 0)}
          />
          <SegmentedTabs
            ariaLabel="Owned or owed"
            fullWidth
            onChange={(side) => setKind(netWorthKinds(side === "debt")[0])}
            options={SIDES}
            value={isDebt ? "debt" : "asset"}
          />
          <QuickPicks
            label="Kind"
            options={netWorthKinds(isDebt).map((key) => ({
              key,
              label: NET_WORTH_KIND_LABELS[key],
            }))}
            value={kind}
            onPick={(next) => setKind(next as NetWorthKind)}
            disabled={isSaving}
          />
          <p className={formStyles.hint}>
            {isDebt
              ? "Loans and card bills you track here are counted already."
              : "Deposits, stocks, funds, PF and gold you track here are counted already."}
          </p>
          <TextField
            data-testid="net-worth-name"
            disabled={isSaving}
            error={Boolean(errors.name)}
            fullWidth
            helperText={errors.name}
            label="Name"
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
            value={name}
          />
          <div className={formStyles.pair}>
            <TextField
              data-testid="net-worth-value"
              disabled={isSaving}
              error={Boolean(errors.value)}
              fullWidth
              helperText={errors.value}
              inputMode="decimal"
              label={isDebt ? "Still to pay (₹)" : "Worth (₹)"}
              onChange={(event) => setValue(event.target.value)}
              value={value}
            />
            <DateField
              disabled={isSaving}
              error={Boolean(errors.asOf)}
              fullWidth
              helperText={errors.asOf}
              label="On"
              onValueChange={setAsOf}
              value={asOf}
            />
          </div>
          <TextField
            disabled={isSaving}
            error={Boolean(errors.notes)}
            fullWidth
            helperText={errors.notes}
            label="Notes (optional)"
            maxLength={500}
            onChange={(event) => setNotes(event.target.value)}
            value={notes}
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
          {item ? "Save changes" : "Add item"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default NetWorthItemDialog;
