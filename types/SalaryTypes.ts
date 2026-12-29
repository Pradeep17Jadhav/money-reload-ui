import type {
  BonusType,
  SalaryComponent,
  SalaryDeduction,
} from "@/types/contracts/enums.generated";

/** Money is integer paise throughout, and a financial year reads "2026-27". */

export type SalaryLine<TKind extends string> = {
  kind: TKind;
  /** The user's own name for it. */
  label: string | null;
  amount: number;
};

/** One month's pay in full. */
export type SalaryStructure = {
  earnings: SalaryLine<SalaryComponent>[];
  deductions: SalaryLine<SalaryDeduction>[];
  employeePf: number;
  /** On top of `employeePf`; the employer does not match it. */
  voluntaryPf: number;
  isPensionMember: boolean;
  /** The employer's shares from the payslip; `null` lets the server work them out. */
  employerPf: number | null;
  employerPension: number | null;
};

export type SalaryFigures = {
  gross: number;
  bonus: number;
  employeePf: number;
  voluntaryPf: number;
  incomeTax: number;
  professionalTax: number;
  otherDeductions: number;
  takeHome: number;
  employerPf: number;
  employerPension: number;
};

export type SalaryMonth = SalaryFigures & {
  month: string;
  hasChange: boolean;
};

export type SalaryRevision = {
  id: string;
  effectiveFrom: string;
  note: string | null;
  structure: SalaryStructure;
  figures: SalaryFigures;
};

export type SalaryBonus = {
  id: string;
  type: BonusType;
  label: string | null;
  date: string;
  amount: number;
};

/** One job in one financial year. */
export type Salary = {
  id: string;
  employer: string;
  financialYear: string;
  startDate: string;
  endDate: string | null;
  /** The pay the year, or the job, started with. */
  structure: SalaryStructure;
  startFigures: SalaryFigures;
  revisions: SalaryRevision[];
  bonuses: SalaryBonus[];
  notes: string | null;
  /** The pay in force today, or at the nearer end of a year that is not this one. */
  current: SalaryStructure;
  currentFigures: SalaryFigures;
  months: SalaryMonth[];
  /** The whole year, with the last saved pay carried on to its end. */
  year: SalaryFigures;
  /** Only the months that are over. */
  toDate: SalaryFigures;
  components: SalaryLine<SalaryComponent>[];
};

/** Every job of one financial year, added up. */
export type SalaryYear = {
  financialYear: string;
  employers: string[];
  year: SalaryFigures;
  toDate: SalaryFigures;
};

export type SalaryList = { items: Salary[]; years: SalaryYear[] };

export type SalaryPayload = {
  employer: string;
  financialYear: string;
  startDate?: string;
  endDate: string | null;
  structure: SalaryStructure;
  notes: string | null;
};

export type SalaryRevisionPayload = Pick<
  SalaryRevision,
  "effectiveFrom" | "note" | "structure"
>;

export type SalaryBonusPayload = Omit<SalaryBonus, "id">;
