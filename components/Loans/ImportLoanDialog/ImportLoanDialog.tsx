"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  Spinner,
  TextField,
} from "@/components/Elements";
import BankIcon from "uireload/icons/BankOutlined";
import BankLogo from "@/components/Cards/BankLogo";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import DueSettingsSection, { DueSettingsNotice } from "@/components/Dues/DueSettingsSection";
import { useDueSettings } from "@/hooks/Finance/useDueSettings";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise, formatPercent } from "@/helpers/money";
import { getCalculationsByIds, listCalculations } from "@/services/loan/calculations";
import { createLoan, listLoans, updateLoan } from "@/services/finance/records";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import { projectLoanCalculation } from "@/components/Loans/helpers/loanProjection";
import type { LoanProjection } from "@/components/Loans/helpers/loanProjection";
import { LOAN_STATUS_OPTIONS, LOAN_TYPE_OPTIONS } from "@/constants/records";
import { InterestType, LoanStatus, LoanType } from "@/types/FinanceTypes";
import type { Loan } from "@/types/FinanceTypes";
import type { SavedLoanCalculation } from "@/types/Loan/CalculationTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";
import styles from "./ImportLoanDialog.module.css";

/**
 * The facts the user supplies; everything else comes from the calculation.
 *
 * Deliberately short. A loan imported from a scenario is, by definition, that scenario plus
 * the handful of things a calculator never knew — who the lender is and what the loan is for.
 */
type TypedField =
  | "title"
  | "lender"
  | "loanType"
  | "status"
  | "purpose"
  | "reference"
  | "notes"
  | "undisbursedAmount"
  | "emiDay";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Called once the loan is saved, so the list can re-read it. */
  onSaved: () => void;
  /**
   * The imported loan being edited, or `null` to import a new one.
   *
   * The same dialog for both, deliberately. An imported loan stores no principal, rate, end
   * date or EMI — they are read from its calculation — so the generic edit form would show a
   * row of empty boxes for the very fields that matter, and would offer to set the ones the
   * API refuses on a linked loan. Editing here instead keeps one form and one rule: the
   * calculation's figures are shown, and only the user's own fields are asked for.
   */
  loan: Loan | null;
};

const DEFAULT_VALUES: Record<TypedField, string> = {
  title: "",
  lender: "",
  loanType: LoanType.HOME,
  status: LoanStatus.ACTIVE,
  purpose: "",
  reference: "",
  notes: "",
  undisbursedAmount: "",
  emiDay: "",
};

/**
 * Rupees typed into a money box, as paise.
 *
 * The same conversion the generic record form applies, inlined because this dialog builds its
 * own payload rather than going through `buildPayload`. A blank box means "not stated" and
 * yields `undefined`, so the key is left out of the request entirely — the API stores `null`,
 * which reads as nobody having said, rather than as zero left to receive.
 */
const rupeesToPaise = (typed: string): number | undefined => {
  const trimmed = typed.trim();

  if (trimmed.length === 0) {
    return undefined;
  }

  const rupees = Number(trimmed);

  if (!Number.isFinite(rupees) || rupees < 0) {
    return undefined;
  }

  return Math.round(rupees * 100);
};

/**
 * The loan type a calculation implies, so the dropdown is not blank on open.
 *
 * The saved scenario recorded which calculator it came from, and that is a better default
 * than asking the user to restate it.
 */
const LOAN_TYPE_BY_CALCULATION_TYPE: Record<string, LoanType> = {
  HOME: LoanType.HOME,
  CAR: LoanType.VEHICLE,
  PERSONAL: LoanType.PERSONAL,
};

/**
 * The scenarios a loan has already been imported from.
 *
 * An imported loan keeps no figures of its own — every one is read back from its calculation —
 * so a second loan off the same scenario is not a second loan. It is the same numbers under a
 * second title, and the user is left maintaining two rows that can never disagree and never
 * need to. Withholding the scenario is therefore the whole point of offering a choice at all.
 *
 * Read from the loans rather than remembered, so it stays right however the list got here: a
 * loan imported on another page, or one deleted since, is accounted for without the dialog
 * keeping any state of its own.
 *
 * Soft-deleted loans are not counted, and that is deliberate rather than incidental: they are
 * not in the default list, and a loan the user threw away should not go on blocking the
 * scenario it came from.
 *
 * Bounded to one page of loans, like every other "which loans exist" read in this app. Beyond
 * `MAX_PAGE_LIMIT` loans an already-imported scenario could slip back into the list — and the
 * API accepts the duplicate, so this is a courtesy rather than a guarantee.
 */
const takenCalculationIds = (loans: Loan[]): Set<string> =>
  new Set(
    loans
      .map((loan) => loan.loanCalculationId)
      .filter((id): id is string => typeof id === "string" && id.length > 0),
  );

const ImportLoanDialog = ({ open, onClose, onSaved, loan }: Props) => {
  const { authorisedRequest } = useAuth();
  const isEditing = loan !== null;
  const dues = useDueSettings("loan_emi");
  const openDues = dues.open;

  const [calculations, setCalculations] = useState<SavedLoanCalculation[]>([]);
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [values, setValues] = useState<Record<TypedField, string>>(DEFAULT_VALUES);
  const [errors, setErrors] = useState<Partial<Record<TypedField, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  /**
   * Reopened, or opened on a different loan, so it must not carry the last one's answers.
   *
   * Editing starts from the loan's own stored fields. Only those are restored — the derived
   * ones are null on an imported loan, and restoring null into a field this dialog does not
   * show would be noise.
   */
  useEffect(() => {
    if (!open) {
      return;
    }

    setSelectedId(loan?.loanCalculationId ?? "");
    setValues(
      loan
        ? {
            title: loan.title,
            lender: loan.lender,
            loanType: loan.loanType,
            status: loan.status,
            purpose: loan.purpose ?? "",
            reference: loan.reference ?? "",
            notes: loan.notes ?? "",
            // Rupees, because that is what the box holds.
            undisbursedAmount:
              loan.undisbursedAmount === null ? "" : String(loan.undisbursedAmount / 100),
            emiDay: loan.emiDay === null ? "" : String(loan.emiDay),
          }
        : DEFAULT_VALUES,
    );
    setErrors({});
    setBanner(null);
    void openDues(loan?.id ?? null);
  }, [loan, open, openDues]);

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
         * Editing needs exactly one calculation, and importing needs all of them. Asking for
         * the whole list to edit one loan would be wasteful, and would put every scenario the
         * user has into a dropdown they are not choosing from.
         *
         * Importing additionally needs the loans already standing, so the scenarios they were
         * imported from can be held back. The two go together because a half-known list is
         * worse than none: failing either read leaves the dropdown closed rather than offering
         * a scenario that may already be spoken for.
         *
         * Editing needs no loans read at all — its scenario is attached already and is never
         * offered for swapping.
         */
        if (isEditing) {
          const result = Object.values(
            await getCalculationsByIds(authorisedRequest, [loan?.loanCalculationId ?? ""]),
          );

          if (cancelled) {
            return;
          }

          setCalculations(result);
          setImportedIds(new Set());

          return;
        }

        const [calculationList, loanList] = await Promise.all([
          listCalculations(authorisedRequest),
          listLoans(authorisedRequest, { limit: MAX_PAGE_LIMIT }),
        ]);

        if (cancelled) {
          return;
        }

        setCalculations(calculationList.items);
        setImportedIds(takenCalculationIds(loanList.items));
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
  }, [authorisedRequest, isEditing, loan?.loanCalculationId, open]);

  /**
   * What the dropdown may offer: every saved scenario except the ones already spoken for.
   *
   * Filtered rather than disabled, so an imported scenario is not something to click past —
   * and the empty state below can say *why* the list is short.
   */
  const available = useMemo(
    () => calculations.filter((entry) => !importedIds.has(entry.id)),
    [calculations, importedIds],
  );

  const selected = useMemo(
    () =>
      isEditing
        ? (calculations[0] ?? null)
        : (available.find((entry) => entry.id === selectedId) ?? null),
    [available, calculations, isEditing, selectedId],
  );

  const projection = useMemo(
    () => (selected ? projectLoanCalculation(selected) : null),
    [selected],
  );

  const handleSelect = useCallback(
    (id: string) => {
      setSelectedId(id);

      const calculation = available.find((entry) => entry.id === id);

      // Prefills only the one field the calculation can actually answer. Leaving the rest
      // alone matters: the user's own wording is not ours to overwrite.
      if (calculation) {
        setValues((current) => ({
          ...current,
          loanType: LOAN_TYPE_BY_CALCULATION_TYPE[calculation.calculationType] ?? current.loanType,
        }));
      }
    },
    [available],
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
    const lender = values.lender.trim();
    const title = values.title.trim();

    const nextErrors: Partial<Record<TypedField, string>> = {};

    if (!title) {
      nextErrors.title = "Give this loan a name.";
    }
    if (!lender) {
      nextErrors.lender = "A lender is required.";
    }

    const emiDayRaw = values.emiDay.trim();

    if (emiDayRaw) {
      const day = Number(emiDayRaw);

      if (!Number.isInteger(day) || day < 1 || day > 28) {
        nextErrors.emiDay = "Choose a day between 1 and 28.";
      }
    }

    const areDuesValid = dues.validate();

    if (Object.keys(nextErrors).length > 0 || !areDuesValid) {
      setErrors(nextErrors);
      return;
    }

    // Editing does not need the calculation: everything that depends on it is already stored
    // on the loan, and the figures this dialog shows are only there to be looked at.
    if (!isEditing && (!selected || !projection)) {
      setBanner("Pick a saved calculation to import.");
      return;
    }

    setIsSaving(true);
    setBanner(null);

    try {
      const undisbursedAmount = rupeesToPaise(values.undisbursedAmount);

      /*
       * The same field list in both modes, and in both it is only what the user owns.
       *
       * On create: plus the calculation reference and the scenario's own start month, which
       * is structural — the API indexes and date-filters every loan by it. Read from the
       * calculation rather than typed, so the two cannot disagree.
       *
       * On edit: nothing else. `loanCalculationId`, `startDate` and `interestType` are simply
       * absent, and PATCH is partial, so they stay as they are. And the derived figures stay
       * absent too, which is not an oversight: the API refuses them on a linked loan, and
       * they are read back from the calculation regardless.
       *
       * The optional strings are sent as explicit `null` when blank, so clearing one actually
       * clears it rather than leaving the old value untouched.
       */
      const fields = {
        title,
        lender,
        loanType: values.loanType,
        status: values.status,
        purpose: values.purpose.trim() || null,
        reference: values.reference.trim() || null,
        notes: values.notes.trim() || null,
        // Null rather than omitted: blank means "nothing left to receive", which is a real
        // answer, and the API stores `null` for exactly that.
        undisbursedAmount: undisbursedAmount ?? null,
        // The day the automatic monthly instalment is debited. Blank opts the loan out.
        emiDay: emiDayRaw ? Number(emiDayRaw) : null,
      };

      if (isEditing && loan) {
        await updateLoan(authorisedRequest, loan.id, fields);
        await dues.save(loan.id);
      } else {
        const created = await createLoan(authorisedRequest, {
          ...fields,
          interestType: InterestType.REDUCING_BALANCE,
          startDate: (projection as LoanProjection).startMonth.format("YYYY-MM-01"),
          loanCalculationId: (selected as SavedLoanCalculation).id,
        });
        await dues.save(created.id);
      }

      onClose();
      onSaved();
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setBanner(copy.banner);
      setErrors(copy.fields as Partial<Record<TypedField, string>>);
    } finally {
      setIsSaving(false);
    }
  }, [authorisedRequest, dues, isEditing, loan, onClose, onSaved, projection, selected, values]);

  return (
    <>
      <DueSettingsNotice form={dues} />
      <AppDialog
        open={open}
        onClose={onClose}
        size="md"
        testId="import-loan-dialog"
        busy={isSaving}
      >
        <DialogTitle>
          {isEditing ? "Edit imported loan" : "Import loan from a saved calculation"}
        </DialogTitle>

        <DialogContent>
          <DialogBanner message={banner} testId="import-loan-banner" />
          <div className={formStyles.columns}>
            {/*
             * The calculation dropdown only exists when importing. On an edit the scenario is
             * already attached, and swapping it for a different one is a different operation —
             * it would silently re-point every figure on the loan, which is not something to do
             * by accident while renaming it.
             */}
            {!isEditing && (
              <div className={formStyles.wide}>
                <SelectField
                  id="import-calculation"
                  label="Saved calculation"
                  fullWidth
                  error={!!listError}
                  value={selectedId}
                  onValueChange={handleSelect}
                  disabled={isLoadingList || available.length === 0}
                  data-testid="import-calculation-select"
                  options={available.map((calculation) => ({
                    value: calculation.id,
                    label: calculation.name,
                  }))}
                />
                {listError && (
                  <p className={styles.error} role="alert">
                    {listError}
                  </p>
                )}
                {!isLoadingList && !listError && available.length === 0 && (
                  <p className={formStyles.hint}>
                    {calculations.length > 0
                      ? "Every saved calculation has already been imported as a loan."
                      : "No saved calculations yet. Save one from a loan calculator first."}
                  </p>
                )}
              </div>
            )}

            {isLoadingList && (
              <p className={formStyles.hint} role="status">
                <Spinner size={14} /> Loading saved calculations
              </p>
            )}

            {projection && (
              <DialogPreview
                testId="import-derived"
                icon={
                  values.lender.trim() ? (
                    <BankLogo bankName={values.lender} size={30} />
                  ) : (
                    <BankIcon size="1.5rem" aria-hidden="true" />
                  )
                }
                title={values.title.trim() || selected?.name || "Imported loan"}
                subtitle={`From the calculation, at ${projection.activeMonth.format("MMMM YYYY")}`}
                facts={[
                  { label: "Amount disbursed", value: formatPaise(projection.principal) },
                  { label: "EMI", value: formatPaise(Math.round(projection.emi)) },
                  { label: "Rate of interest", value: formatPercent(projection.interestRate) },
                  { label: "Ends", value: projection.endMonth.format("MMM YYYY") },
                  {
                    label: "Tenure",
                    value: `${Math.floor(projection.tenureMonths / 12)}y ${projection.tenureMonths % 12}m`,
                  },
                ]}
              />
            )}

            {/*
             * The calculation behind an edited loan could not be read — deleted, or belonging to
             * somebody else. Said plainly rather than left as an absent panel, because the loan
             * still works: its own fields are editable and saving them does not touch the link.
             */}
            {isEditing && !isLoadingList && !listError && !projection && (
              <DialogBanner
                severity="warning"
                testId="import-calculation-missing"
                message="The saved calculation behind this loan could not be read, so its figures are not shown. You can still edit the details below."
              />
            )}

            <TextField
              fullWidth
              label="Title"
              required
              value={values.title}
              onChange={(event) => handleChange("title", event.target.value)}
              error={!!errors.title}
              helperText={errors.title}
              reserveHelperSpace
              disabled={isSaving}
              data-testid="import-title"
            />
            <TextField
              fullWidth
              label="Lender"
              required
              value={values.lender}
              onChange={(event) => handleChange("lender", event.target.value)}
              error={!!errors.lender}
              helperText={errors.lender}
              reserveHelperSpace
              disabled={isSaving}
              data-testid="import-lender"
            />
            <div className={formStyles.pair}>
              <SelectField
                fullWidth
                label="Loan type"
                value={values.loanType}
                onValueChange={(value) => handleChange("loanType", value)}
                disabled={isSaving}
                data-testid="import-loan-type"
                options={LOAN_TYPE_OPTIONS}
              />
              <TextField
                fullWidth
                type="number"
                label="EMI day"
                value={values.emiDay}
                onChange={(event) => handleChange("emiDay", event.target.value)}
                error={!!errors.emiDay}
                helperText={errors.emiDay ?? "Set to add this loan's EMI as an expense each month."}
                disabled={isSaving}
                data-testid="import-emi-day"
                min={1}
                max={28}
                step={1}
              />
            </div>
            <MoreOptions
              label="Status, purpose, notes and alerts"
              hasError={Object.keys(dues.errors).length > 0}
            >
              <div className={formStyles.stack}>
                <div className={formStyles.pair}>
                  <SelectField
                    fullWidth
                    label="Status"
                    value={values.status}
                    onValueChange={(value) => handleChange("status", value)}
                    disabled={isSaving}
                    data-testid="import-status"
                    options={LOAN_STATUS_OPTIONS}
                  />
                  <TextField
                    fullWidth
                    label="Undisbursed amount"
                    value={values.undisbursedAmount}
                    onChange={(event) => handleChange("undisbursedAmount", event.target.value)}
                    disabled={isSaving}
                    data-testid="import-undisbursed"
                    inputMode="decimal"
                  />
                </div>
                <TextField
                  fullWidth
                  label="Reference"
                  value={values.reference}
                  onChange={(event) => handleChange("reference", event.target.value)}
                  disabled={isSaving}
                  data-testid="import-reference"
                />
                <TextField
                  fullWidth
                  label="Purpose"
                  value={values.purpose}
                  onChange={(event) => handleChange("purpose", event.target.value)}
                  disabled={isSaving}
                  data-testid="import-purpose"
                />
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Notes"
                  value={values.notes}
                  onChange={(event) => handleChange("notes", event.target.value)}
                  disabled={isSaving}
                  data-testid="import-notes"
                />
              </div>
              <DueSettingsSection
                form={dues}
                disabled={isSaving}
                hint={
                  values.emiDay ? undefined : "The EMI is on Tasks once this loan has an EMI date."
                }
              />
            </MoreOptions>
          </div>
        </DialogContent>

        <DialogActions className={styles.actions}>
          <ActionButton
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
            data-testid="import-cancel"
          >
            Cancel
          </ActionButton>
          <ActionButton
            variant="solid"
            onClick={() => {
              void handleSave();
            }}
            /*
             * Gated on the calculation only when importing. Editing must not depend on it:
             * a loan whose scenario has been deleted still has editable fields of its own, and
             * refusing to save them would make a broken link permanent.
             */
            disabled={isSaving || (!isEditing && !selected)}
            data-testid="import-save"
            loading={isSaving}
          >
            {isEditing ? "Save changes" : "Import loan"}
          </ActionButton>
        </DialogActions>
      </AppDialog>
    </>
  );
};

export default ImportLoanDialog;
