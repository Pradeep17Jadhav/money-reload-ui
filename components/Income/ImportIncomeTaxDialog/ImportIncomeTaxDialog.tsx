"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  DateField,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  Spinner,
  TextField,
} from "@/components/Elements";
import BanknotesIcon from "uireload/icons/BanknotesOutlined";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise } from "@/helpers/money";
import { todayAsDateOnly } from "@/helpers/dates";
import {
  getIncomeTaxCalculationsByIds,
  listIncomeTaxCalculations,
} from "@/services/incomeTax/calculations";
import { createIncome, listIncomes, updateIncome } from "@/services/finance/records";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import TagField from "@/components/Common/TagField/TagField";
import { parseTagKey, tagKey } from "@/constants/tags";
import { PAYMENT_MODE_OPTIONS } from "@/constants/records";
import { projectIncomeTaxScenario } from "@/components/IncomeTax/helpers/incomeTaxScenario";
import { toDisplayRegime } from "@/types/IncomeTax/CalculationTypes";
import type { SavedIncomeTaxCalculation } from "@/types/IncomeTax/CalculationTypes";
import { PaymentMode } from "@/types/FinanceTypes";
import type { Budget } from "@/types/ConfigTypes";
import type { Income } from "@/types/FinanceTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";
import styles from "./ImportIncomeTaxDialog.module.css";

/**
 * The fields this dialog asks for.
 *
 * **`amount` and `taxPaid` are deliberately absent.** Both are the scenario's: its annual income
 * is the figure, and the tax is worked out from that figure against the site's budget config. A
 * box asking for either would be asking the user to retype a number the import is about to supply
 * — and a stored copy would be a second source of truth that could disagree with the scenario
 * the record points at.
 *
 * Everything here is the income's *own* history: who paid it, how it arrived, and when. No
 * calculator can answer any of it.
 */
type TypedField = "source" | "date" | "tag" | "paymentMode" | "payer" | "reference" | "notes";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Called once the income is saved, so the list can re-read it. */
  onSaved: () => void;
  /**
   * The imported income being edited, or `null` to import a new one.
   *
   * The same dialog for both, for the reason `ImportLoanDialog` is one dialog: an imported
   * income stores no amount and no tax, so the generic edit form would offer to set exactly the
   * two fields the API refuses on a linked record.
   */
  income: Income | null;
  /** The site's income-tax budgets, needed to work a scenario out. */
  budgets: Budget[];
};

const DEFAULT_VALUES: Record<TypedField, string> = {
  source: "",
  date: todayAsDateOnly(),
  tag: "income:salary",
  paymentMode: "",
  payer: "",
  reference: "",
  notes: "",
};

const tagBody = (key: string) => {
  const { tagId, subtagId } = parseTagKey(key);

  return { tagId: tagId ?? "income", subtagId };
};

const ImportIncomeTaxDialog = ({ open, onClose, onSaved, income, budgets }: Props) => {
  const { authorisedRequest } = useAuth();
  const isEditing = income !== null;

  const [scenarios, setScenarios] = useState<SavedIncomeTaxCalculation[]>([]);
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [values, setValues] = useState<Record<TypedField, string>>(DEFAULT_VALUES);
  const [errors, setErrors] = useState<Partial<Record<TypedField, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  /**
   * Reopened, or opened on a different income, so it must not carry the last one's answers.
   *
   * Editing restores only the income's own fields. `amount` and `taxPaid` are the scenario's, so
   * restoring them here would put a stored copy into a form that has no box for them.
   */
  useEffect(() => {
    if (!open) {
      return;
    }

    setSelectedId(income?.incomeTaxCalculationId ?? "");
    setValues(
      income
        ? {
            source: income.source,
            date: income.date,
            tag: tagKey(income.tagId, income.subtagId),
            paymentMode: income.paymentMode,
            payer: income.payer ?? "",
            reference: income.reference ?? "",
            notes: income.notes ?? "",
          }
        : DEFAULT_VALUES,
    );
    setErrors({});
    setBanner(null);
  }, [income, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      setIsLoadingList(true);
      setListError(null);

      try {
        /*
         * Editing needs exactly one scenario, and importing needs all of them — plus the incomes
         * already standing, so the scenarios they were imported from can be held back. The two
         * go together because a half-known list is worse than none: failing either read leaves
         * the dropdown closed rather than offering something already spoken for.
         */
        if (isEditing) {
          const result = Object.values(
            await getIncomeTaxCalculationsByIds(authorisedRequest, [
              income?.incomeTaxCalculationId ?? "",
            ]),
          );

          if (cancelled) {
            return;
          }

          setScenarios(result);
          setImportedIds(new Set());
          return;
        }

        const [scenarioList, incomeList] = await Promise.all([
          listIncomeTaxCalculations(authorisedRequest),
          listIncomes(authorisedRequest, { limit: MAX_PAGE_LIMIT }),
        ]);

        if (cancelled) {
          return;
        }

        setScenarios(scenarioList.items);
        setImportedIds(
          new Set(
            incomeList.items
              .filter(
                (item) =>
                  typeof item.incomeTaxCalculationId === "string" &&
                  item.incomeTaxCalculationId.length > 0,
              )
              .map((item) => item.incomeTaxCalculationId as string),
          ),
        );
      } catch (thrown) {
        if (!cancelled) {
          setListError(getAuthErrorCopy(thrown).banner);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingList(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, income?.incomeTaxCalculationId, isEditing, open]);

  /**
   * What the dropdown may offer: every saved scenario except one an income already stands for.
   *
   * A second income off one scenario is not a second income — it is the same annual figure filed
   * twice, and the user is left maintaining two rows that can never disagree and never need to.
   */
  const available = useMemo(
    () => scenarios.filter((entry) => !importedIds.has(entry.id)),
    [importedIds, scenarios],
  );

  const selected = useMemo(
    () =>
      isEditing
        ? (scenarios[0] ?? null)
        : (available.find((entry) => entry.id === selectedId) ?? null),
    [available, isEditing, scenarios, selectedId],
  );

  /**
   * What the scenario works out to, shown rather than asked for.
   *
   * A panel, not disabled inputs: these are not locked against being changed, they simply are not
   * this form's to set. The figures come back from the scenario on every read, so anything typed
   * here would be discarded.
   */
  const derived = useMemo(
    () => (selected ? projectIncomeTaxScenario(selected, budgets) : null),
    [budgets, selected],
  );

  const handleChange = useCallback((field: TypedField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const { [field]: _cleared, ...rest } = current;
      return rest;
    });
  }, []);

  const handleSave = useCallback(async () => {
    const source = values.source.trim();
    const nextErrors: Partial<Record<TypedField, string>> = {};

    if (!source) {
      nextErrors.source = "Give this income a source.";
    }
    if (!values.date) {
      nextErrors.date = "When was this received?";
    }
    if (!values.paymentMode) {
      nextErrors.paymentMode = "How was this paid?";
    }

    if (!isEditing && (!selected || !derived)) {
      // Saving without a scenario would create a plain income with no amount, which is not a
      // record the API can accept.
      setBanner("Pick a saved calculation to import.");
      return;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    setBanner(null);

    try {
      /*
       * Only the fields the income owns. `amount` and `taxPaid` are absent on purpose — the API
       * refuses them beside `incomeTaxCalculationId`, because the scenario already holds both and
       * a stored copy could never be told from the real one on a later read.
       *
       * The optional strings go as explicit `null` when blank, so clearing one actually clears it
       * rather than leaving the old value untouched.
       */
      const fields = {
        source,
        date: values.date,
        ...tagBody(values.tag),
        paymentMode: values.paymentMode as PaymentMode,
        payer: values.payer.trim() || null,
        reference: values.reference.trim() || null,
        notes: values.notes.trim() || null,
      };

      if (isEditing && income) {
        // Not sent at all on an edit: `incomeTaxCalculationId`, `amount` and `taxPaid` are simply
        // absent, and PATCH is partial, so the record keeps pointing at the same scenario.
        await updateIncome(authorisedRequest, income.id, fields);
      } else {
        await createIncome(authorisedRequest, {
          ...fields,
          isRecurring: false,
          // No frequency: the API rejects a period on a record that says it does not recur, and
          // an imported annual figure is a one-off entry rather than a repeating one.
          incomeTaxCalculationId: (selected as SavedIncomeTaxCalculation).id,
        });
      }

      onClose();
      onSaved();
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setErrors(copy.fields as Partial<Record<TypedField, string>>);
      /*
       * An error naming a field this dialog has no box for (a recurrence rule, say) cannot be
       * shown on an input, and getAuthErrorCopy leaves the banner empty for field errors. Without
       * this, the save fails with nothing on screen to explain why.
       */
      const hasVisibleFieldError = Object.keys(copy.fields).some(
        (field) => field in DEFAULT_VALUES,
      );
      setBanner(
        copy.banner ?? (hasVisibleFieldError ? null : (Object.values(copy.fields)[0] ?? null)),
      );
    } finally {
      setIsSaving(false);
    }
  }, [authorisedRequest, derived, income, isEditing, onClose, onSaved, selected, values]);

  return (
    <AppDialog open={open} onClose={onClose} testId="import-income-tax-dialog" busy={isSaving}>
      <DialogTitle>
        {isEditing ? "Edit imported income" : "Import income from a saved calculation"}
      </DialogTitle>

      <DialogContent>
        <DialogBanner message={banner} testId="import-income-tax-banner" />
        <div className={formStyles.stack}>
          {/* The same reasoning as the loan dialog: swapping the scenario would silently re-point
            both the amount and the tax, which is not something to do while renaming a record. */}
          {!isEditing && (
            <div>
              <SelectField
                id="import-income-tax"
                label="Saved calculation"
                fullWidth
                error={!!listError}
                value={selectedId}
                onValueChange={setSelectedId}
                disabled={isLoadingList || available.length === 0}
                data-testid="import-income-tax-select"
                options={available.map((scenario) => ({
                  value: scenario.id,
                  label: `${scenario.name} — ${scenario.financialYear} · ${toDisplayRegime(scenario.regime)}`,
                }))}
              />
              {listError && (
                <p className={styles.error} role="alert">
                  {listError}
                </p>
              )}
              {!isLoadingList && !listError && available.length === 0 && (
                <p className={formStyles.hint} data-testid="import-income-tax-no-scenarios">
                  {scenarios.length > 0
                    ? "Every saved calculation has already been imported as an income."
                    : "No saved income tax calculations yet. Save one from the income tax calculator first."}
                </p>
              )}
            </div>
          )}

          {isLoadingList && (
            <p className={formStyles.hint} role="status">
              <Spinner size={14} /> Loading saved calculations
            </p>
          )}

          {derived && (
            <DialogPreview
              testId="import-income-tax-derived"
              isApart
              icon={<BanknotesIcon size="1.5rem" aria-hidden="true" />}
              title={values.source.trim() || "Imported income"}
              subtitle={`From the calculation, for AY ${derived.assessmentYear}`}
              facts={[
                { label: "Annual income", value: formatPaise(derived.annualIncome) },
                { label: "Tax for the year", value: formatPaise(derived.tax) },
              ]}
            />
          )}

          {/* Said plainly rather than left as an absent panel: the income still works, its own
            fields are editable, and saving them does not touch the link. */}
          {isEditing && !isLoadingList && !listError && !derived && (
            <DialogBanner
              severity="warning"
              testId="import-income-tax-missing"
              message="The saved calculation behind this income could not be read, so its figures are not shown. You can still edit the details below."
            />
          )}

          <TextField
            fullWidth
            required
            label="Source"
            value={values.source}
            onChange={(event) => handleChange("source", event.target.value)}
            error={!!errors.source}
            helperText={errors.source}
            reserveHelperSpace
            disabled={isSaving}
            data-testid="import-income-source"
          />
          <div className={formStyles.pair}>
            <DateField
              fullWidth
              required
              label="Date"
              value={values.date}
              onValueChange={(value) => handleChange("date", value)}
              error={!!errors.date}
              helperText={errors.date}
              disabled={isSaving}
              data-testid="import-income-date"
            />
            <SelectField
              fullWidth
              required
              label="Payment mode"
              value={values.paymentMode}
              onValueChange={(value) => handleChange("paymentMode", value)}
              error={!!errors.paymentMode}
              helperText={errors.paymentMode}
              reserveHelperSpace
              disabled={isSaving}
              data-testid="import-income-mode"
              options={PAYMENT_MODE_OPTIONS}
            />
          </div>
          <TagField
            value={values.tag}
            onChange={(value) => handleChange("tag", value)}
            disabled={isSaving}
            testId="import-income-tag"
          />
          <MoreOptions label="Payer, reference and notes">
            <TextField
              fullWidth
              label="Payer"
              value={values.payer}
              onChange={(event) => handleChange("payer", event.target.value)}
              disabled={isSaving}
              data-testid="import-income-payer"
            />
            <TextField
              fullWidth
              label="Reference"
              value={values.reference}
              onChange={(event) => handleChange("reference", event.target.value)}
              disabled={isSaving}
              data-testid="import-income-reference"
            />
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Notes"
              value={values.notes}
              onChange={(event) => handleChange("notes", event.target.value)}
              disabled={isSaving}
              data-testid="import-income-notes"
            />
          </MoreOptions>
        </div>
      </DialogContent>

      <DialogActions className={styles.actions}>
        <ActionButton
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
          data-testid="import-income-cancel"
        >
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => {
            void handleSave();
          }}
          disabled={isSaving || (!isEditing && !selected)}
          data-testid="import-income-save"
          loading={isSaving}
        >
          {isEditing ? "Save changes" : "Import income"}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default ImportIncomeTaxDialog;

/** Re-exported so a caller can tell an imported income from a recorded one without importing
 *  the dialog itself. */
export { isImportedIncome } from "@/hooks/Income/useImportedIncomeFigures";
