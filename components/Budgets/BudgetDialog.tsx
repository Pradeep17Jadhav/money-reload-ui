"use client";

import { useState } from "react";
import classnames from "classnames";
import GaugeIcon from "uireload/icons/GaugeOutlined";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  TextField,
} from "@/components/Elements";
import { spendingLabel } from "@/components/Overview/overviewHelpers";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatMonthOnly } from "@/helpers/dates";
import { formatPaise, paiseToRupees, validateMoneyInput } from "@/helpers/money";
import { saveBudget } from "@/services/finance/budgets";
import type { Budget, BudgetLimit, BudgetList } from "@/types/BudgetTypes";
import { TAG_IDS } from "@/types/contracts/tagCatalog.generated";
import type { TagId } from "@/types/contracts/tagCatalog.generated";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  /** `YYYY-MM`: the month the budget starts in. */
  month: string;
  /** The budget in force in that month, to start from. */
  budget: Budget | null;
  /** What each tag cost a month lately, in paise. */
  averages: Record<string, number>;
  onClose: () => void;
  onSaved: (list: BudgetList) => void;
};

/** Everything money is spent under. */
const TAGS = TAG_IDS.filter((tagId) => tagId !== "income");

const asText = (paise: number) => String(paiseToRupees(paise));

/** A limit for each tag that matters, and one for everything together if wanted. */
const BudgetDialog = ({ month, budget, averages, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [limits, setLimits] = useState<Partial<Record<TagId, string>>>(() =>
    Object.fromEntries([
      ...TAGS.filter((tagId) => averages[tagId]).map((tagId) => [tagId, ""]),
      ...(budget?.limits ?? []).map(({ tagId, amount }) => [tagId, asText(amount)]),
    ]),
  );
  const [total, setTotal] = useState(budget?.total ? asText(budget.total) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const shown = TAGS.filter((tagId) => limits[tagId] !== undefined);
  const hidden = TAGS.filter((tagId) => limits[tagId] === undefined);
  const filled = shown.filter((tagId) => limits[tagId]?.trim());
  const added = filled.reduce(
    (sum, tagId) => sum + (validateMoneyInput(limits[tagId] ?? "").paise ?? 0),
    0,
  );
  const canFillIn = shown.some((tagId) => averages[tagId] && !limits[tagId]?.trim());

  const fillInAverages = () =>
    setLimits(
      Object.fromEntries(
        shown.map((tagId) => [
          tagId,
          limits[tagId]?.trim() || (averages[tagId] ? asText(averages[tagId]) : ""),
        ]),
      ),
    );

  const submit = async () => {
    const found: Record<string, string> = {};
    const parsed: BudgetLimit[] = filled.map((tagId) => {
      const { paise = 0, error } = validateMoneyInput(limits[tagId] ?? "");
      if (error) found[tagId] = error;
      return { tagId, amount: paise };
    });
    const whole = total.trim() ? validateMoneyInput(total) : {};
    if (whole.error) found.total = whole.error;
    else if (whole.paise !== undefined && whole.paise < added) {
      found.total = `The tags add up to ${formatPaise(added)}, which is more.`;
    }
    const isEmpty = parsed.length === 0 && !total.trim();
    setErrors(found);
    setBanner(
      isEmpty ? "Set a limit for at least one tag, or for everything together." : null,
    );
    if (isEmpty || Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      onSaved(
        await saveBudget(authorisedRequest, {
          month,
          limits: parsed,
          total: whole.paise ?? null,
        }),
      );
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setErrors(copy.fields);
      setBanner(copy.banner ?? "Check the limits and try again.");
      setIsSaving(false);
    }
  };

  return (
    <AppDialog
      open
      size="md"
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="budget-dialog"
    >
      <DialogTitle>{budget ? "Change budget" : "Set a budget"}</DialogTitle>
      <DialogContent>
        <div className={formStyles.columns}>
          <DialogBanner message={banner} />
          <DialogPreview
            icon={<GaugeIcon size="1.5rem" aria-hidden="true" />}
            title={`From ${formatMonthOnly(month)}`}
            subtitle="Every month, until you change it"
            amount={formatPaise(validateMoneyInput(total).paise ?? added)}
          />
          <p className={formStyles.hint}>
            Earlier months keep the budget they had. Leave a tag empty to set no limit on it.
          </p>
          {canFillIn && (
            <ActionButton
              className={classnames(formStyles.wide, formStyles.start)}
              size="sm"
              variant="outline"
              onClick={fillInAverages}
              disabled={isSaving}
            >
              Fill in my averages
            </ActionButton>
          )}
          {shown.length > 0 && (
            <div className={classnames(formStyles.pair, formStyles.wide)}>
              {shown.map((tagId) => (
                <TextField
                  key={tagId}
                  data-testid={`budget-${tagId}`}
                  disabled={isSaving}
                  error={Boolean(errors[tagId])}
                  fullWidth
                  helperText={
                    errors[tagId] ??
                    (averages[tagId] ? `Average ${formatPaise(averages[tagId])}` : undefined)
                  }
                  inputMode="decimal"
                  label={`${spendingLabel(tagId)} (₹)`}
                  onChange={(event) => setLimits({ ...limits, [tagId]: event.target.value })}
                  value={limits[tagId] ?? ""}
                />
              ))}
            </div>
          )}
          {hidden.length > 0 && (
            <SelectField
              disabled={isSaving}
              fullWidth
              label="Add a tag"
              onValueChange={(tagId) => {
                if (tagId) setLimits({ ...limits, [tagId]: "" });
              }}
              options={hidden.map((tagId) => ({
                value: tagId,
                label: spendingLabel(tagId),
              }))}
              value=""
            />
          )}
          <TextField
            data-testid="budget-total"
            disabled={isSaving}
            error={Boolean(errors.total)}
            fullWidth
            helperText={
              errors.total ??
              "Optional. Counts all spending, also in tags without a limit of their own."
            }
            inputMode="decimal"
            label="Limit for everything (₹)"
            onChange={(event) => setTotal(event.target.value)}
            value={total}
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
          Save budget
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default BudgetDialog;
