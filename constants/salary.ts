import { BonusType, SalaryComponent, SalaryDeduction } from "@/types/contracts/enums.generated";

export const SALARY_COMPONENT_LABELS: Record<SalaryComponent, string> = {
  [SalaryComponent.BASIC]: "Basic pay",
  [SalaryComponent.DEARNESS_ALLOWANCE]: "Dearness allowance (DA)",
  [SalaryComponent.HRA]: "House rent allowance (HRA)",
  [SalaryComponent.SPECIAL_ALLOWANCE]: "Special allowance",
  [SalaryComponent.CONVEYANCE]: "Conveyance allowance",
  [SalaryComponent.LEAVE_TRAVEL]: "Leave travel allowance (LTA)",
  [SalaryComponent.MEDICAL]: "Medical allowance",
  [SalaryComponent.FOOD]: "Food allowance",
  [SalaryComponent.EDUCATION]: "Education allowance",
  [SalaryComponent.CITY_COMPENSATORY]: "City allowance (CCA)",
  [SalaryComponent.OTHER]: "Other",
};

export const SALARY_DEDUCTION_LABELS: Record<SalaryDeduction, string> = {
  [SalaryDeduction.PROFESSIONAL_TAX]: "Professional tax",
  [SalaryDeduction.INCOME_TAX]: "Income tax (TDS)",
  [SalaryDeduction.INSURANCE]: "Insurance",
  [SalaryDeduction.OTHER]: "Other",
};

export const BONUS_TYPE_LABELS: Record<BonusType, string> = {
  [BonusType.PERFORMANCE]: "Performance bonus",
  [BonusType.ANNUAL]: "Annual bonus",
  [BonusType.FESTIVAL]: "Festival bonus",
  [BonusType.JOINING]: "Joining bonus",
  [BonusType.RETENTION]: "Retention bonus",
  [BonusType.VARIABLE_PAY]: "Variable pay",
  [BonusType.OTHER]: "Other bonus",
};

const optionsOf = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export const SALARY_COMPONENT_OPTIONS = optionsOf(SALARY_COMPONENT_LABELS);
export const SALARY_DEDUCTION_OPTIONS = optionsOf(SALARY_DEDUCTION_LABELS);
export const BONUS_TYPE_OPTIONS = optionsOf(BONUS_TYPE_LABELS);
