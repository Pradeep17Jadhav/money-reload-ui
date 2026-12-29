"use client";

import { useState } from "react";
import { DateField, TextField } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { formatDateOnly, isDateOnly } from "@/helpers/dates";
import { financialYearRange, structureOn } from "@/sdk/finance/salary";
import { saveSalaryRevision } from "@/services/finance/salaries";
import type { Salary, SalaryRevision } from "@/types/SalaryTypes";
import SalaryFormDialog from "./SalaryFormDialog";
import { draftOfStructure } from "./structureDraft";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  salary: Salary;
  /** The change to edit; without one, a new change is added. */
  revision: SalaryRevision | null;
  /** The day a new change starts. */
  from: string;
  onClose: () => void;
  onSaved: (salary: Salary) => void;
};

/**
 * A change of salary from a day on. It opens with the pay in force on that day, so only what
 * changed has to be typed, as a month of a loan schedule does.
 */
const RevisionDialog = ({ salary, revision, from, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [effectiveFrom, setEffectiveFrom] = useState(revision?.effectiveFrom ?? from);
  const [note, setNote] = useState(revision?.note ?? "");
  const lastDay = salary.endDate ?? financialYearRange(salary.financialYear).to;

  const validate = () => {
    const errors: Record<string, string> = {};
    if (
      !isDateOnly(effectiveFrom) ||
      effectiveFrom <= salary.startDate ||
      effectiveFrom > lastDay
    ) {
      errors.effectiveFrom = `Pick a day after ${formatDateOnly(salary.startDate)}, up to ${formatDateOnly(lastDay)}.`;
    }
    return errors;
  };

  return (
    <SalaryFormDialog
      title={revision ? "Edit salary change" : "Change salary"}
      name={salary.employer}
      subtitle={`Take-home from ${formatDateOnly(effectiveFrom)}`}
      submitLabel={revision ? "Save changes" : "Add change"}
      initial={() => draftOfStructure(revision?.structure ?? structureOn(salary, from))}
      validate={validate}
      onClose={onClose}
      onSubmit={async (structure) => {
        const answer = await saveSalaryRevision(
          authorisedRequest,
          salary.id,
          { effectiveFrom, note: note.trim() || null, structure },
          revision?.id,
        );
        onSaved(answer.salary);
      }}
      testId="revision-dialog"
    >
      {({ errors, disabled }) => (
        <>
          <p className={formStyles.hint}>
            The new pay counts from this day until the next change. A month with a change in it is
            paid by days.
          </p>
          <DateField
            data-testid="revision-date"
            disabled={disabled}
            error={Boolean(errors.effectiveFrom)}
            fullWidth
            helperText={errors.effectiveFrom}
            label="From"
            onValueChange={setEffectiveFrom}
            value={effectiveFrom}
          />
          <TextField
            disabled={disabled}
            fullWidth
            label="Why it changed (optional)"
            maxLength={120}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Appraisal, promotion"
            value={note}
          />
        </>
      )}
    </SalaryFormDialog>
  );
};

export default RevisionDialog;
