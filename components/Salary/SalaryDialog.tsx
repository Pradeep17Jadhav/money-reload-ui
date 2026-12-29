"use client";

import { useState } from "react";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import { DateField, SelectField, TextField } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { formatDateOnly, isDateOnly, todayAsDateOnly } from "@/helpers/dates";
import {
  financialYearName,
  financialYearOf,
  financialYearRange,
} from "@/sdk/finance/salary";
import { createSalary, updateSalary } from "@/services/finance/salaries";
import type { Salary } from "@/types/SalaryTypes";
import SalaryFormDialog from "./SalaryFormDialog";
import { draftOfStructure, emptyStructureDraft } from "./structureDraft";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

/** How far back a salary can be added, for the provident fund it paid. */
const PAST_YEARS = 15;

type Props = {
  /** The salary to edit; without one, a new salary is added. */
  salary: Salary | null;
  /** The year a new salary starts in. */
  financialYear: string;
  onClose: () => void;
  onSaved: (salary: Salary) => void;
};

/** A job in one financial year: who pays, from when, and the pay it starts with. */
const SalaryDialog = ({ salary, financialYear, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [employer, setEmployer] = useState(salary?.employer ?? "");
  const [year, setYear] = useState(salary?.financialYear ?? financialYear);
  const [startDate, setStartDate] = useState(
    salary?.startDate ?? financialYearRange(financialYear).from,
  );
  const [endDate, setEndDate] = useState(salary?.endDate ?? "");
  const [notes, setNotes] = useState(salary?.notes ?? "");

  const range = financialYearRange(year);
  const thisYear = Number(financialYearOf(todayAsDateOnly()).slice(0, 4));
  const years = Array.from({ length: PAST_YEARS + 2 }, (_, index) =>
    financialYearName(thisYear + 1 - index),
  );

  const pickYear = (next: string) => {
    // The start follows the year unless the user moved it off 1 April.
    if (startDate === range.from) setStartDate(financialYearRange(next).from);
    setYear(next);
  };

  const validate = () => ({
    ...(employer.trim() ? {} : { employer: "Enter who pays this salary." }),
    ...(isDateOnly(startDate) && startDate >= range.from && startDate <= range.to
      ? {}
      : { startDate: `Pick a day in ${year}.` }),
    ...(endDate === "" || (isDateOnly(endDate) && endDate >= startDate && endDate <= range.to)
      ? {}
      : { endDate: `Pick a day in ${year}, after the start.` }),
  });

  return (
    <SalaryFormDialog
      title={salary ? "Edit salary" : "Add salary"}
      name={employer.trim() || "New salary"}
      subtitle={`Take-home from ${formatDateOnly(startDate)}`}
      submitLabel={salary ? "Save changes" : "Add salary"}
      initial={() => (salary ? draftOfStructure(salary.structure) : emptyStructureDraft())}
      validate={validate}
      onClose={onClose}
      onSubmit={async (structure) => {
        const body = {
          employer: employer.trim(),
          startDate,
          endDate: endDate || null,
          structure,
          notes: notes.trim() || null,
        };
        const answer = salary
          ? await updateSalary(authorisedRequest, salary.id, body)
          : await createSalary(authorisedRequest, { ...body, financialYear: year });
        onSaved(answer.salary);
      }}
      testId="salary-dialog"
    >
      {({ errors, disabled }) => (
        <>
          <TextField
            data-testid="salary-employer"
            disabled={disabled}
            error={Boolean(errors.employer)}
            fullWidth
            helperText={errors.employer}
            label="Employer"
            maxLength={120}
            onChange={(event) => setEmployer(event.target.value)}
            value={employer}
          />
          <div className={formStyles.pair}>
            <SelectField
              disabled={disabled || salary !== null}
              fullWidth
              label="Financial year"
              onValueChange={pickYear}
              options={(years.includes(year) ? years : [year, ...years]).map((value) => ({
                value,
                label: value,
              }))}
              value={year}
            />
            <DateField
              data-testid="salary-start"
              disabled={disabled}
              error={Boolean(errors.startDate)}
              fullWidth
              helperText={errors.startDate}
              label="Paid from"
              onValueChange={setStartDate}
              value={startDate}
            />
          </div>
          <MoreOptions
            label="Last day of the job and notes"
            hasError={Boolean(errors.endDate)}
          >
            <DateField
              disabled={disabled}
              error={Boolean(errors.endDate)}
              fullWidth
              helperText={errors.endDate ?? "Leave empty while you work there."}
              label="Last day"
              onValueChange={setEndDate}
              value={endDate}
            />
            <TextField
              disabled={disabled}
              fullWidth
              label="Notes"
              maxLength={1000}
              minRows={2}
              multiline
              onChange={(event) => setNotes(event.target.value)}
              value={notes}
            />
          </MoreOptions>
        </>
      )}
    </SalaryFormDialog>
  );
};

export default SalaryDialog;
