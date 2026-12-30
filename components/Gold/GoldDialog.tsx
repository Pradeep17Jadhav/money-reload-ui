"use client";

import { useState } from "react";
import CoinIcon from "uireload/icons/CoinOutlined";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import QuickPicks from "@/components/Common/AppDialog/QuickPicks";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  TextField,
} from "@/components/Elements";
import { GOLD_KIND_LABELS, GOLD_MARKING_OPTIONS, purityOptions } from "@/constants/gold";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise, validateMoneyInput } from "@/helpers/money";
import { goldWorth, rateOfFineness } from "@/sdk/finance/gold";
import { saveGold } from "@/services/finance/gold";
import { GoldKind, GoldMarking } from "@/types/contracts/enums.generated";
import type { GoldHolding, GoldPortfolio } from "@/types/GoldTypes";
import {
  billOfDraft,
  draftOfHolding,
  emptyGoldDraft,
  finenessOf,
  gramsOfDraft,
  OTHER_PURITY,
  parseGold,
  withKind,
  withMarking,
} from "./goldDraft";
import type { GoldDraft, GoldErrors } from "./goldDraft";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  /** The item to edit; without one, a new item is added. */
  holding: GoldHolding | null;
  /** Today's price of a gram of pure gold. */
  rate: number | null;
  onClose: () => void;
  onSaved: (portfolio: GoldPortfolio) => void;
};

const COST_OPTIONS = [
  { value: "rate", label: "Rate per gram" },
  { value: "total", label: "Total paid" },
];

/** What a digital balance or a bond is bought in has no pieces to count. */
const hasPieces = (kind: GoldKind) => kind !== GoldKind.DIGITAL && kind !== GoldKind.SOVEREIGN_BOND;

/** One gold purchase: what it is, how pure, how heavy, and what was paid. */
const GoldDialog = ({ holding, rate, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [draft, setDraft] = useState(() => (holding ? draftOfHolding(holding) : emptyGoldDraft()));
  const [errors, setErrors] = useState<GoldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isOrnament = draft.kind === GoldKind.ORNAMENT;
  const fineness = finenessOf(draft);
  const grams = gramsOfDraft(draft);
  const bill = billOfDraft(draft);
  const cost =
    draft.costBy === "total"
      ? validateMoneyInput(draft.amountPaid, { allowZero: true }).paise
      : bill?.total;
  const worth = rate !== null && fineness !== null ? goldWorth(grams, fineness, rate) : null;

  const patch = (change: Partial<GoldDraft>) => setDraft({ ...draft, ...change });
  /** What every text box of the form shares. */
  const box = (name: keyof GoldDraft, helper?: string) => ({
    "data-testid": `gold-${name}`,
    disabled: isSaving,
    error: Boolean(errors[name]),
    fullWidth: true,
    helperText: errors[name] ?? helper,
    onChange: (event: { target: { value: string } }) => patch({ [name]: event.target.value }),
    value: draft[name],
  });

  const submit = async () => {
    const parsed = parseGold(draft);
    setBanner(null);
    if ("errors" in parsed) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    setIsSaving(true);
    try {
      onSaved(await saveGold(authorisedRequest, parsed.payload, holding?.id));
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setErrors(copy.fields);
      setBanner(copy.banner ?? "Check the fields and try again.");
      setIsSaving(false);
    }
  };

  return (
    <AppDialog
      open
      size="md"
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="gold-dialog"
    >
      <DialogTitle>{holding ? "Edit gold" : "Add gold"}</DialogTitle>
      <DialogContent>
        <div className={formStyles.columns}>
          <DialogBanner message={banner} />
          <DialogPreview
            icon={<CoinIcon size="1.5rem" aria-hidden="true" />}
            title={draft.name.trim() || GOLD_KIND_LABELS[draft.kind]}
            subtitle={bill ? "Gold, making charge and GST" : "What you paid"}
            amount={cost === undefined ? undefined : formatPaise(cost)}
            isApart
            facts={[
              ...(bill
                ? [
                    { label: "Making charge", value: formatPaise(bill.making) },
                    { label: "GST", value: formatPaise(bill.gst) },
                  ]
                : []),
              ...(worth ? [{ label: "Worth now", value: formatPaise(worth) }] : []),
            ]}
            testId="gold-preview"
          />
          <QuickPicks
            label="Kind of gold"
            options={Object.entries(GOLD_KIND_LABELS).map(([key, label]) => ({ key, label }))}
            value={draft.kind}
            onPick={(kind) => setDraft(withKind(draft, kind as GoldKind))}
            disabled={isSaving}
          />
          <div className={formStyles.stack}>
            <TextField {...box("name")} label="Name" maxLength={120} />
            <div className={formStyles.pair}>
              {isOrnament && (
                <SelectField
                  disabled={isSaving}
                  fullWidth
                  label="Marked"
                  onValueChange={(marking) => setDraft(withMarking(draft, marking as GoldMarking))}
                  options={GOLD_MARKING_OPTIONS}
                  value={draft.marking}
                />
              )}
              <SelectField
                data-testid="gold-purity"
                disabled={isSaving}
                error={Boolean(errors.purity)}
                fullWidth
                helperText={errors.purity}
                label="Purity"
                onValueChange={(purity) => patch({ purity })}
                options={[
                  ...purityOptions(isOrnament ? draft.marking : null),
                  { value: OTHER_PURITY, label: "Another purity" },
                ]}
                value={draft.purity}
              />
              {draft.purity === OTHER_PURITY && (
                <TextField
                  {...box("otherFineness", "Gold in 1000 parts")}
                  inputMode="decimal"
                  label="Fineness"
                />
              )}
              <TextField
                {...box("grams", isOrnament ? "Without stones" : undefined)}
                inputMode="decimal"
                label={hasPieces(draft.kind) ? "Grams each" : "Grams"}
              />
              {hasPieces(draft.kind) && (
                <TextField {...box("pieces")} inputMode="numeric" label="Pieces" />
              )}
              <DateField
                disabled={isSaving}
                error={Boolean(errors.purchaseDate)}
                fullWidth
                helperText={errors.purchaseDate}
                label="Bought on"
                onValueChange={(purchaseDate) => patch({ purchaseDate })}
                value={draft.purchaseDate}
              />
            </div>
          </div>
          <div className={formStyles.stack}>
            <SegmentedTabs
              ariaLabel="How the cost is entered"
              fullWidth
              onChange={(costBy) => patch({ costBy: costBy as GoldDraft["costBy"] })}
              options={COST_OPTIONS}
              value={draft.costBy}
            />
            {draft.costBy === "total" ? (
              <TextField
                {...box("amountPaid", "The total on the bill. Enter 0 for a gift.")}
                inputMode="decimal"
                label="Total paid (₹)"
              />
            ) : (
              <div className={formStyles.pair}>
                <div className={formStyles.wide}>
                  <TextField
                    {...box(
                      "ratePaid",
                      rate !== null && fineness !== null
                        ? `The rate of this purity on that day. Today: ${formatPaise(rateOfFineness(rate, fineness))}`
                        : "The rate of this purity on that day, before GST.",
                    )}
                    inputMode="decimal"
                    label="Rate per gram (₹)"
                  />
                </div>
                <TextField
                  {...box("makingChargePercent", "Of the gold's price")}
                  inputMode="decimal"
                  label="Making charge (%)"
                />
                <TextField {...box("gstPercent")} inputMode="decimal" label="GST on gold (%)" />
              </div>
            )}
          </div>
          <MoreOptions
            label={
              draft.costBy === "total" ? "Making charge, GST and notes" : "Other charges and notes"
            }
            hasError={Boolean(
              errors.makingGstPercent ??
              errors.otherCharges ??
              (draft.costBy === "total"
                ? (errors.makingChargePercent ?? errors.gstPercent)
                : undefined),
            )}
          >
            {draft.costBy === "total" && (
              <>
                <p className={formStyles.hint}>
                  These only work out what the same item would cost today.
                </p>
                <div className={formStyles.pair}>
                  <TextField
                    {...box("makingChargePercent")}
                    inputMode="decimal"
                    label="Making charge (%)"
                  />
                  <TextField {...box("gstPercent")} inputMode="decimal" label="GST on gold (%)" />
                </div>
              </>
            )}
            <div className={formStyles.pair}>
              <TextField
                {...box("makingGstPercent")}
                inputMode="decimal"
                label="GST on making (%)"
              />
              <TextField
                {...box("otherCharges", "Stones, hallmarking")}
                inputMode="decimal"
                label="Other charges (₹)"
              />
            </div>
            <TextField {...box("notes")} label="Notes" maxLength={1000} minRows={2} multiline />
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
          {holding ? "Save changes" : "Add gold"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default GoldDialog;
