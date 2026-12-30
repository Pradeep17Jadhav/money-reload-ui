"use client";

import AddIcon from "uireload/icons/Add";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import ToggleRow from "@/components/Common/ToggleRow/ToggleRow";
import { ActionButton, IconButton, SelectField, TextField } from "@/components/Elements";
import { SALARY_COMPONENT_OPTIONS, SALARY_DEDUCTION_OPTIONS } from "@/constants/salary";
import { paiseToRupees } from "@/helpers/money";
import { usualEmployeePf } from "@/sdk/finance/salary";
import { SalaryComponent, SalaryDeduction } from "@/types/contracts/enums.generated";
import { lineDraft, structureOfDraft } from "./structureDraft";
import type { LineDraft, StructureDraft, StructureErrors } from "./structureDraft";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";
import styles from "./Salary.module.css";

type LinesProps<TKind extends string> = {
  title: string;
  /** Names a line for a screen reader, such as "earning". */
  noun: string;
  addLabel: string;
  /** What a new line starts as: the first kind that is not in the list yet. */
  options: { value: string; label: string }[];
  other: TKind;
  lines: LineDraft<TKind>[];
  errors: StructureErrors;
  disabled: boolean;
  onChange: (lines: LineDraft<TKind>[]) => void;
};

/** A list of parts, each with what it is and how much of it a month. */
const Lines = <TKind extends string>({
  title,
  noun,
  addLabel,
  options,
  other,
  lines,
  errors,
  disabled,
  onChange,
}: LinesProps<TKind>) => {
  const update = (key: string, patch: Partial<LineDraft<TKind>>) =>
    onChange(lines.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  const add = () => {
    const used = new Set<string>(lines.map(({ kind }) => kind));
    const next = options.find(({ value }) => !used.has(value))?.value ?? other;
    onChange([...lines, lineDraft(next as TKind)]);
  };

  return (
    <fieldset className={styles.lines}>
      <legend className={styles.legend}>{title}</legend>
      {lines.map((line, index) => (
        <div key={line.key} className={styles.line}>
          <SelectField
            aria-label={`Kind of ${noun} ${index + 1}`}
            className={styles.lineKind}
            disabled={disabled}
            fullWidth
            onValueChange={(kind) => update(line.key, { kind: kind as TKind })}
            options={options}
            value={line.kind}
          />
          <TextField
            aria-label={`Amount of ${noun} ${index + 1} (₹ a month)`}
            className={styles.lineAmount}
            data-testid={`${noun}-amount-${index}`}
            disabled={disabled}
            error={Boolean(errors[line.key])}
            fullWidth
            helperText={errors[line.key]}
            inputMode="decimal"
            onChange={(event) => update(line.key, { amount: event.target.value })}
            placeholder="₹ a month"
            value={line.amount}
          />
          <IconButton
            aria-label={`Remove ${noun} ${index + 1}`}
            className={styles.lineRemove}
            disabled={disabled}
            onClick={() => onChange(lines.filter(({ key }) => key !== line.key))}
            size="sm"
            tone="danger"
          >
            <DeleteOutlinedIcon size="1.25rem" />
          </IconButton>
          {line.kind === other && (
            <TextField
              className={styles.lineLabel}
              disabled={disabled}
              fullWidth
              label="What it is called"
              maxLength={60}
              onChange={(event) => update(line.key, { label: event.target.value })}
              value={line.label}
            />
          )}
        </div>
      ))}
      <ActionButton
        disabled={disabled}
        onClick={add}
        size="sm"
        startIcon={<AddIcon />}
        variant="soft"
      >
        {addLabel}
      </ActionButton>
    </fieldset>
  );
};

type Props = {
  draft: StructureDraft;
  errors: StructureErrors;
  disabled: boolean;
  onChange: (draft: StructureDraft) => void;
};

/** One month's pay, for two columns of a form: its parts, then the PF and what else is taken. */
const StructureEditor = ({ draft, errors, disabled, onChange }: Props) => {
  const patch = (change: Partial<StructureDraft>) => onChange({ ...draft, ...change });
  const usualPf = String(paiseToRupees(usualEmployeePf(structureOfDraft(draft).earnings)));
  const isUsualPf = draft.employeePf === null;

  return (
    <>
      <Lines
        title="Earnings each month, before tax"
        noun="earning"
        addLabel="Add an earning"
        options={SALARY_COMPONENT_OPTIONS}
        other={SalaryComponent.OTHER}
        lines={draft.earnings}
        errors={errors}
        disabled={disabled}
        onChange={(earnings) => patch({ earnings })}
      />

      <div className={formStyles.stack}>
        <fieldset className={styles.lines}>
          <legend className={styles.legend}>Provident fund (PF)</legend>
          <TextField
            data-testid="employee-pf"
            disabled={disabled}
            error={Boolean(errors.employeePf)}
            fullWidth
            helperText={
              errors.employeePf ??
              (isUsualPf
                ? "12% of basic pay and DA. Type the amount on your payslip if it differs, or clear it if you have no PF."
                : "What your payslip takes each month.")
            }
            inputMode="decimal"
            label="Your PF contribution (₹ a month)"
            onChange={(event) => patch({ employeePf: event.target.value })}
            value={draft.employeePf ?? (usualPf === "0" ? "" : usualPf)}
          />
          {!isUsualPf && usualPf !== "0" && (
            <ActionButton
              className={styles.start}
              disabled={disabled}
              onClick={() => patch({ employeePf: null })}
              size="sm"
            >
              Use 12% of basic pay, ₹{Number(usualPf).toLocaleString("en-IN")}
            </ActionButton>
          )}
          <TextField
            disabled={disabled}
            error={Boolean(errors.voluntaryPf)}
            fullWidth
            helperText={errors.voluntaryPf}
            inputMode="decimal"
            label="Voluntary PF, if any (₹ a month)"
            onChange={(event) => patch({ voluntaryPf: event.target.value })}
            value={draft.voluntaryPf}
          />
          <MoreOptions
            label="Employer share and pension"
            hasError={Boolean(errors.employerPf ?? errors.employerPension)}
          >
            <ToggleRow
              label="Part of the pension scheme (EPS)"
              description="8.33% of pay, up to the wage limit, goes to the pension from your employer's share."
              checked={draft.isPensionMember}
              onChange={() => patch({ isPensionMember: !draft.isPensionMember })}
            />
            <p className={formStyles.hint}>
              Your employer pays as much as you do. Fill these in only when your payslip says
              something else.
            </p>
            <div className={formStyles.pair}>
              <TextField
                disabled={disabled}
                error={Boolean(errors.employerPf)}
                fullWidth
                helperText={errors.employerPf}
                inputMode="decimal"
                label="Employer to PF"
                onChange={(event) => patch({ employerPf: event.target.value })}
                value={draft.employerPf}
              />
              <TextField
                disabled={disabled}
                error={Boolean(errors.employerPension)}
                fullWidth
                helperText={errors.employerPension}
                inputMode="decimal"
                label="To pension"
                onChange={(event) => patch({ employerPension: event.target.value })}
                value={draft.employerPension}
              />
            </div>
          </MoreOptions>
        </fieldset>

        <Lines
          title="Other deductions each month"
          noun="deduction"
          addLabel="Add a deduction"
          options={SALARY_DEDUCTION_OPTIONS}
          other={SalaryDeduction.OTHER}
          lines={draft.deductions}
          errors={errors}
          disabled={disabled}
          onChange={(deductions) => patch({ deductions })}
        />
      </div>
    </>
  );
};

export default StructureEditor;
