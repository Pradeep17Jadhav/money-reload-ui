import { MONEY_INPUT_ERRORS, paiseToRupees, rupeesToPaise } from "@/helpers/money";
import { monthTotals, usualEmployeePf } from "@/sdk/finance/salary";
import { SalaryComponent, SalaryDeduction } from "@/types/contracts/enums.generated";
import type { SalaryLine, SalaryStructure } from "@/types/SalaryTypes";

/** One earning or deduction as it is typed: text until the form is sent. */
export type LineDraft<TKind extends string> = {
  key: string;
  kind: TKind;
  label: string;
  /** Rupees a month. */
  amount: string;
};

export type StructureDraft = {
  earnings: LineDraft<SalaryComponent>[];
  deductions: LineDraft<SalaryDeduction>[];
  /** `null` follows the usual 12% of basic pay and DA as they are typed. */
  employeePf: string | null;
  voluntaryPf: string;
  isPensionMember: boolean;
  /** Empty lets the server work the employer's shares out. */
  employerPf: string;
  employerPension: string;
};

/** Messages by the key of a line, or by the name of a field. */
export type StructureErrors = Record<string, string>;

let counter = 0;

export const lineDraft = <TKind extends string>(
  kind: TKind,
  line?: SalaryLine<TKind>,
): LineDraft<TKind> => {
  counter += 1;
  return {
    key: `line-${counter}`,
    kind,
    label: line?.label ?? "",
    amount: line ? String(paiseToRupees(line.amount)) : "",
  };
};

/** A new salary asks for the three parts most payslips have. */
export const emptyStructureDraft = (): StructureDraft => ({
  earnings: [
    lineDraft<SalaryComponent>(SalaryComponent.BASIC),
    lineDraft<SalaryComponent>(SalaryComponent.HRA),
    lineDraft<SalaryComponent>(SalaryComponent.SPECIAL_ALLOWANCE),
  ],
  deductions: [],
  employeePf: null,
  voluntaryPf: "",
  isPensionMember: true,
  employerPf: "",
  employerPension: "",
});

const typed = (paise: number | null): string =>
  paise === null || paise === 0 ? "" : String(paiseToRupees(paise));

export const draftOfStructure = (structure: SalaryStructure): StructureDraft => ({
  earnings: structure.earnings.map((line) => lineDraft(line.kind, line)),
  deductions: structure.deductions.map((line) => lineDraft(line.kind, line)),
  // Saved as the usual 12%, it goes on following the pay.
  employeePf:
    structure.employeePf > 0 && structure.employeePf === usualEmployeePf(structure.earnings)
      ? null
      : typed(structure.employeePf),
  voluntaryPf: typed(structure.voluntaryPf),
  isPensionMember: structure.isPensionMember,
  employerPf: structure.employerPf === null ? "" : String(paiseToRupees(structure.employerPf)),
  employerPension:
    structure.employerPension === null ? "" : String(paiseToRupees(structure.employerPension)),
});

/** What a field holds so far. Text that is no amount counts as nothing until it is one. */
const paiseOf = (text: string): number => {
  const parsed = rupeesToPaise(text);
  return parsed.ok ? parsed.paise : 0;
};

const linesOf = <TKind extends string>(drafts: LineDraft<TKind>[]): SalaryLine<TKind>[] =>
  drafts
    .map(({ kind, label, amount }) => ({
      kind,
      label: label.trim() || null,
      amount: paiseOf(amount),
    }))
    .filter(({ amount }) => amount > 0);

/** The structure as far as it is filled in, for the preview. */
export const structureOfDraft = (draft: StructureDraft): SalaryStructure => {
  const earnings = linesOf(draft.earnings);
  return {
    earnings,
    deductions: linesOf(draft.deductions),
    employeePf:
      draft.employeePf === null ? usualEmployeePf(earnings) : paiseOf(draft.employeePf),
    voluntaryPf: paiseOf(draft.voluntaryPf),
    isPensionMember: draft.isPensionMember,
    employerPf: draft.employerPf.trim() ? paiseOf(draft.employerPf) : null,
    employerPension: draft.employerPension.trim() ? paiseOf(draft.employerPension) : null,
  };
};

/** Everything that keeps the draft from being saved. A line without an amount is left out. */
export const structureErrors = (draft: StructureDraft): StructureErrors => {
  const errors: StructureErrors = {};
  const check = (key: string, text: string) => {
    const parsed = rupeesToPaise(text);
    if (!parsed.ok && parsed.reason === "format") errors[key] = MONEY_INPUT_ERRORS.format;
  };

  [...draft.earnings, ...draft.deductions].forEach(({ key, amount }) => check(key, amount));
  check("employeePf", draft.employeePf ?? "");
  check("voluntaryPf", draft.voluntaryPf);
  check("employerPf", draft.employerPf);
  check("employerPension", draft.employerPension);
  if (Object.keys(errors).length > 0) return errors;

  const structure = structureOfDraft(draft);
  if (structure.earnings.length === 0) {
    const first = draft.earnings[0];
    return { [first?.key ?? "structure"]: "Enter at least one part of the salary." };
  }
  if (monthTotals(structure).takeHome < 0) {
    return { structure: "The deductions are more than the salary." };
  }
  return {};
};
