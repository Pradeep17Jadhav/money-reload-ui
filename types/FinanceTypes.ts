import type { TagId, SubtagId } from "@/types/contracts/tagCatalog.generated";
import {
  AccountType,
  AmountMode,
  CardBillPaymentType,
  CardStatus,
  CardType,
  CounterpartyKind,
  Destination,
  DueState,
  ExpenseCategory,
  GoalCategory,
  GoalPriority,
  GoalStatus,
  IncomeCategory,
  InstallmentStatus,
  InstallmentType,
  InterestType,
  InvestmentStatus,
  InvestmentType,
  LoanStatus,
  LoanType,
  MerchantType,
  PaymentSource,
  RecurrenceFrequency,
  RecurringStatus,
  Relationship,
  ReminderOffset,
  UpiApp,
} from "@/types/contracts/enums.generated";

export {
  AccountType,
  AmountMode,
  CardBillPaymentType,
  CardStatus,
  CardType,
  CompoundingFrequency,
  CounterpartyKind,
  Destination,
  DueGroup,
  DueState,
  EntityType,
  ExpenseCategory,
  GoalCategory,
  GoalPriority,
  GoalStatus,
  IncomeCategory,
  InstallmentStatus,
  InstallmentType,
  InterestType,
  InvestmentStatus,
  InvestmentType,
  LoanStatus,
  LoanType,
  MerchantType,
  PaymentSource,
  RecurrenceFrequency,
  RecurringStatus,
  Relationship,
  ReminderOffset,
  UpiApp,
} from "@/types/contracts/enums.generated";





/**
 * The one vocabulary for how money moves — income, expenses and card-bill payments alike.
 *
 * `PaymentMode` and `CardPaymentSource` are aliases kept so existing call sites keep their names;
 * both name this same enum and therefore the same values.
 */

export const PaymentMode = PaymentSource;
export type PaymentMode = PaymentSource;

/** Shared by income and expense. */

/** The two kinds of card the API tracks. */

/** A card's lifecycle, separate from whether it is past its expiry date. */

export const CardPaymentSource = PaymentSource;
export type CardPaymentSource = PaymentSource;



/** Which loan an `installment` expense is paying down. */

/**
 * What the user is holding.
 *
 * Split by whether a return can be worked out from what is stored, because that is the only
 * distinction the app acts on:
 *
 * - **Fixed return** — the amount, rate and term fully determine the value, so it is derived
 *   on every read and stored nowhere.
 * - **Market-linked** — a price nothing here can predict, so the value *is* stored and the
 *   user maintains it as markets move.
 */


/** How many times a year interest is added. */

export type Investment = RecordTimestamps & {
  /** The user's own name for this holding. Never derived. */
  title: string;
  type: InvestmentType;
  /** `YYYY-MM-DD`. When the money went in. */
  startDate: string;
  /** Integer paise, for a type funded by one lump sum. */
  amount: number | null;
  /** Integer paise per month, for a type funded by instalments. */
  monthlyAmount: number | null;
  /** Annual percentage. Null on a market-linked holding, which has no rate. */
  rate: number | null;
  tenureYears: number | null;
  tenureMonths: number | null;
  tenureDays: number | null;
  compoundingsPerYear: number | null;
  /** Annual percentage the instalment rises. `sip` only. */
  stepUpPercent: number | null;
  /**
   * What it is worth, for a market-linked holding only. Maintained by the user, because this
   * app cannot read a market price and there is nowhere else to ask.
   */
  currentValue: number | null;
  institution: string | null;
  bankId: string | null;
  reference: string | null;
  notes: string | null;
  status: InvestmentStatus;
};

export type CreateInvestmentPayload = {
  title: string;
  type: InvestmentType;
  startDate: string;
  amount?: number;
  monthlyAmount?: number;
  rate?: number;
  tenureYears?: number;
  tenureMonths?: number;
  tenureDays?: number;
  compoundingsPerYear?: number;
  stepUpPercent?: number;
  currentValue?: number;
  institution?: string;
  bankId?: string | null;
  reference?: string;
  notes?: string;
  status?: InvestmentStatus;
};

/**
 * No derived field appears in either payload — no maturity value, no profit, no return
 * percentage. Every one is arithmetic over the fields above, and the API refuses anything the
 * investment's type does not own.
 */
export type UpdateInvestmentPayload = Partial<CreateInvestmentPayload>;




/** Every record carries these, plus a nullable `deletedAt` for soft deletes. */
export type RecordTimestamps = {
  id: string;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Loan = RecordTimestamps & {
  /**
   * The user's own name for this loan. Mandatory, and separate from `lender`, because one bank
   * issues many loans and the bank is not what tells a user's own loans apart. Asked for even
   * on an imported loan: a calculation knows the amount and the rate, not what this loan is
   * called.
   */
  title: string;
  lender: string;
  /** The user's bank account the loan is with; its EMIs are debited from it. */
  bankId?: string | null;
  loanType: LoanType;
  /**
   * Integer paise. `null` on an imported loan, which reads its figures from
   * `loanCalculationId` instead of storing a copy that goes stale.
   */
  principal: number | null;
  /** A percentage, 0-100. Not money. `null` on an imported loan. */
  interestRate: number | null;
  interestType: InterestType;
  /**
   * `YYYY-MM-DD`. Stored even on an imported loan, because the API indexes and
   * date-filters on it. It always agrees with the calculation's own start month.
   */
  startDate: string;
  /** `YYYY-MM-DD`. `null` on an imported loan; a calculation can end before its tenure. */
  endDate: string | null;
  /** Integer paise. Absent for non-EMI and imported loans. */
  emiAmount: number | null;
  emiDay: number | null;
  tenureMonths: number | null;
  /**
   * Sanctioned but not yet advanced, in paise. `null` when the user has not said.
   *
   * Informational only, and stored for imported loans exactly as for recorded ones: no
   * calculation can answer it, so there is nothing to derive it from.
   */
  undisbursedAmount: number | null;
  /**
   * The saved calculation this loan was imported from, or `null` for a loan the user
   * recorded. The only place an imported loan's figures live.
   */
  loanCalculationId: string | null;
  status: LoanStatus;
  purpose: string | null;
  reference: string | null;
  notes: string | null;
};

export type Income = RecordTimestamps & {
  source: string;
  /**
   * Integer paise, or `null` on an income imported from a saved income-tax scenario.
   *
   * An imported income's amount is read from that scenario rather than stored, so the two can
   * never disagree once a budget is revised. A client that reads a `null` here must resolve it
   * from `incomeTaxCalculationId` — and must never read it as zero.
   */
  amount: number | null;
  /** `YYYY-MM-DD`. */
  date: string;
  category: IncomeCategory;
  paymentMode: PaymentMode;
  payer: string | null;
  destination: Destination;
  reason: string | null;
  reference: string | null;
  /**
   * Integer paise. TDS withheld, or `null` on an imported income — the tax belongs to the
   * scenario, which in turn reads it from the site's budget config.
   */
  taxPaid: number | null;
  /**
   * The saved income-tax scenario this entry was imported from, or `null` for one recorded by
   * hand. The presence of this is what makes the two fields above resolve from elsewhere.
   */
  incomeTaxCalculationId: string | null;
  isRecurring: boolean;
  recurrenceFrequency: RecurrenceFrequency | null;
  notes: string | null;
};

export type Card = RecordTimestamps & {
  /** The user's own name for the card — "HDFC Regalia", "Salary account card". */
  title: string;
  cardType: CardType;
  /** The issuing bank's display name, snapshotted from the linked bank account. */
  bankName: string;
  /** The linked bank account id. */
  bankId: string;
  /** Exactly four digits. The only part of the card number this service keeps. */
  last4: string;
  /** `**** **** **** 1234`, built by the API from `last4`. */
  maskedNumber: string;
  expiryMonth: number | null;
  expiryYear: number | null;
  /** `MM/YY` convenience string, or `null` when no expiry was entered. */
  expiry: string | null;
  /**
   * Day of the month the statement is generated, 1–31, for a credit card. `null` on a
   * debit card.
   */
  billGenerationDay: number | null;
  /** Day of the month the bill falls due, 1–31, for a credit card. `null` on a debit card. */
  billDueDay: number | null;
  /** Whether a UPI payment can be made on this credit card. */
  upiEnabled: boolean;
  /** Integer paise, when the user chooses to record it. */
  creditLimit: number | null;
  status: CardStatus;
  notes: string | null;
};

export type CardBill = RecordTimestamps & {
  cardId: string;
  /** The statement month this bill belongs to, `YYYY-MM`. */
  month: string;
  /** `YYYY-MM-DD`, snapshotted from the card's cycle when the bill was created. */
  generationDate: string;
  /** `YYYY-MM-DD`, snapshotted from the card's cycle when the bill was created. */
  dueDate: string;
  /** Integer paise. */
  amount: number;
  /** Integer paise, or `null` when the user did not enter it. */
  minimumDue: number | null;
  /** `YYYY-MM-DD`, or `null` while the bill is pending. */
  paymentDate: string | null;
  /** `null` while the bill is pending. */
  paymentSource: CardPaymentSource | null;
  /** The account the payment left, when recorded. */
  bankId?: string | null;
  upiApp?: UpiApp | null;
  /** `null` while the bill is pending. */
  paymentType: CardBillPaymentType | null;
  /** Integer paise paid when the whole outstanding balance was cleared, else `null`. */
  totalOutstanding: number | null;
  /** The later bill whose total outstanding payment also cleared this one. Server-owned. */
  settledByBillId: string | null;
  notes: string | null;
  /** The `/expenses` record this bill's payment was mirrored into. Server-owned. */
  expenseId: string | null;
  /** Read-only. A bill with a `paymentDate` is paid. */
  isPaid: boolean;
  /** Read-only. What was paid for this bill, integer paise. `0` when another bill settled it. */
  paidAmount: number;
  /** Read-only. What a minimum payment left unpaid; the bank adds it to the next statement. */
  carriedAmount: number;
  /** Read-only. `amount` while pending, `0` once paid. */
  pendingAmount: number;
  /** Read-only. Only ever true for a pending bill past its due date. */
  isOverdue: boolean;
  /** Read-only. Negative once the due date has passed. */
  daysUntilDue: number;
};

export type Expense = RecordTimestamps & {
  title: string;
  /**
   * Integer paise, or `null` on an expense linked to a loan.
   *
   * A linked expense's amount is read from that loan's amortisation **at this expense's own
   * month** - not at the current month, and never re-read at display time from whatever the
   * loan says now. A client that reads a null here must resolve it from `loanId` and `date`.
   */
  amount: number | null;
  /**
   * Which month this expense belongs to. The anchor the amount is resolved at, and the one
   * thing about this payment the loan cannot know - which of its months were actually paid.
   */
  date: string;
  /** `null` on a linked expense, which is an `installment` by definition. */
  category: ExpenseCategory | null;
  /** Required when `category` is `installment`, and null otherwise. */
  installmentType: InstallmentType | null;
  /**
   * The loan this expense pays down, or `null` for one recorded by hand.
   *
   * The whole of a linked expense's figures live behind this: amount, category and kind are
   * all read from the loan, so there is exactly one source of truth for an instalment and it
   * is the loan's own amortisation.
   */
  loanId: string | null;
  /**
   * On an instalment linked to a loan: `completed` once paid, `not_required` when it did not
   * happen, and `null` while it is still due. Never set on an expense recorded by hand.
   */
  installmentStatus?: InstallmentStatus | null;
  paymentMode: PaymentMode;
  bankId: string | null;
  cardId: string | null;
  /** The app a UPI payment was made with, when recorded. */
  upiApp?: UpiApp | null;
  destination: Destination;
  merchant: string | null;
  reason: string | null;
  reference: string | null;
  isEssential: boolean;
  notes: string | null;
};

export type Goal = RecordTimestamps & {
  title: string;
  description: string | null;
  /** Integer paise. */
  targetAmount: number;
  /** Integer paise. May exceed `targetAmount`. */
  currentAmount: number;
  /** `YYYY-MM-DD`. */
  targetDate: string;
  /** Integer paise. */
  monthlyContribution: number | null;
  category: GoalCategory;
  priority: GoalPriority;
  status: GoalStatus;
  notes: string | null;
  /**
   * Server-computed and read-only. Sending any of the three is a validation
   * error, so none of them appear in the create or update payloads.
   */
  progressPercent: number;
  remainingAmount: number;
  daysRemaining: number;
};

export type ListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

/** Every list response returns `items` plus `meta`, never a bare array. */
export type ListResponse<TItem> = {
  items: TItem[];
  meta: ListMeta;
};

export type SortDirection = "asc" | "desc";

/** Query parameters accepted by every list endpoint. Unknown ones are ignored. */
export type ListQuery = {
  page?: number;
  limit?: number;
  /** A `-` prefix already encodes the direction. */
  sort?: string;
  order?: SortDirection;
  /** `YYYY-MM-DD`, inclusive lower bound on the resource's primary date. */
  from?: string;
  /** `YYYY-MM-DD`, inclusive upper bound. */
  to?: string;
  /**
   * Restrict to these record ids. Sent as repeated query keys, which every list route
   * accepts alongside the comma-separated form.
   *
   * Needed because one screen can point at a different record per row — an expense's linked
   * loan, say — and resolving those one request at a time puts a round trip between the user
   * and every figure on screen.
   */
  ids?: string[];
  /** Repeatable type filter, sent as repeated query keys. */
  type?: string[];
  search?: string;
  includeDeleted?: boolean;
  /** Repeatable filters are sent as repeated query keys, not arrays. */
  category?: string[];
  status?: string[];
  loanType?: string[];
  paymentMode?: string[];
  priority?: string[];
  /** Card filters. `bankName` is repeatable; the others are enum filters. */
  cardType?: string[];
  bankName?: string[];
  /** A statement month, `YYYY-MM`. */
  month?: string;
  isPaid?: boolean;
  isRecurring?: boolean;
  isEssential?: boolean;
};

export type LoansSummary = {
  totalLoans: number;
  activeLoans: number;
  closedLoans: number;
  totalPrincipal: number;
  totalEmi: number;
  /**
   * Loans imported from a calculation. They store neither principal nor EMI, so they add
   * nothing to the two totals above; this says how many were left out of them.
   */
  importedLoans?: number;
  byLoanType: { loanType: LoanType; count: number; totalPrincipal: number }[];
  asOf: string;
};

export type IncomeGroup = {
  category: IncomeCategory;
  count: number;
  totalAmount: number;
};

export type PaymentModeGroup = {
  paymentMode: PaymentMode;
  count: number;
  totalAmount: number;
};

export type ExpenseGroup = {
  category: ExpenseCategory;
  count: number;
  totalAmount: number;
};

export type IncomesSummary = {
  totalIncome: number;
  recordCount: number;
  averageIncome: number;
  byCategory: IncomeGroup[];
  byPaymentMode: PaymentModeGroup[];
  asOf: string;
};

export type ExpensesSummary = {
  totalExpense: number;
  recordCount: number;
  averageExpense: number;
  essentialTotal: number;
  nonEssentialTotal: number;
  byCategory: ExpenseGroup[];
  byPaymentMode: PaymentModeGroup[];
  asOf: string;
};

export type GoalsSummary = {
  totalGoals: number;
  activeGoals: number;
  achievedGoals: number;
  totalTargetAmount: number;
  totalCurrentAmount: number;
  totalRemainingAmount: number;
  overallProgressPercent: number;
  byCategory: {
    category: GoalCategory;
    count: number;
    totalTargetAmount: number;
    totalCurrentAmount: number;
  }[];
  asOf: string;
};

/** One credit card's unpaid position across every bill it has. */
export type CardSummaryEntry = {
  cardId: string;
  title: string;
  bankName: string;
  last4: string;
  /** Integer paise still unpaid across all of this card's bills. */
  outstandingAmount: number;
  pendingBills: number;
  /** Integer paise of the outstanding amount whose due date has passed. */
  overdueAmount: number;
  /** `YYYY-MM-DD`, the earliest pending due date, or `null` when nothing is pending. */
  nextDueDate: string | null;
};

export type CardsSummary = {
  totalCards: number;
  creditCards: number;
  debitCards: number;
  activeCards: number;
  blockedCards: number;
  /** Integer paise. */
  totalCreditLimit: number;
  /** Integer paise, across every unpaid bill on every credit card. */
  totalOutstanding: number;
  /** Integer paise, the overdue part of `totalOutstanding`. */
  totalOverdue: number;
  /** Credit cards only. A debit card has no bills to summarise. */
  byCard: CardSummaryEntry[];
  asOf: string;
};

/** One card's share of a statement month's bills. */
/** One billing cycle of a credit card: its purchases, its bill, and what the two leave out. */
export type CardStatement = {
  /** `YYYY-MM`. */
  month: string;
  generationDate: string;
  dueDate: string;
  /** `null` until the bill is added. */
  bill: CardBill | null;
  expenses: Expense[];
  registeredAmount: number;
  /** What a minimum payment left on the bill before. */
  carriedInAmount: number;
  unregisteredAmount: number;
  excessAmount: number;
};

/** Bill amounts no recorded card expense accounts for, dated by their statements. */
export type UnregisteredSpend = {
  totalAmount: number;
  items: {
    cardId: string;
    cardTitle: string;
    billId: string;
    month: string;
    date: string;
    amount: number;
  }[];
};

export type CardBillSummaryEntry = {
  cardId: string;
  title: string | null;
  bankName: string | null;
  last4: string | null;
  totalDue: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  billCount: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
};

export type CardBillsSummary = {
  /** The statement month these figures describe, `YYYY-MM`. */
  month: string;
  /** Integer paise. */
  totalDue: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  billCount: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
  byCard: CardBillSummaryEntry[];
  asOf: string;
};

/** A field present in a create payload. Absent keys are not sent at all. */
export type CreateLoanPayload = {
  title: string;
  lender: string;
  bankId?: string | null;
  loanType: LoanType;
  interestType: InterestType;
  /** Always sent, and always from the calculation on an import. */
  startDate: string;
  /**
   * Import from a saved calculation. When present, `principal`, `interestRate`,
   * `endDate`, `emiAmount` and `tenureMonths` must be omitted — the API refuses them,
   * because two sources of truth for one loan is worse than none.
   */
  loanCalculationId?: string | null;
  principal?: number;
  interestRate?: number;
  endDate?: string;
  emiAmount?: number;
  emiDay?: number;
  tenureMonths?: number;
  /**
   * Sanctioned but not yet advanced. Never derived from a calculation and never summed
   * into anything — it is the user's own note about how much of the loan is still to come.
   */
  undisbursedAmount?: number;
  status?: LoanStatus;
  purpose?: string;
  reference?: string;
  notes?: string;
};

export type UpdateLoanPayload = Partial<CreateLoanPayload>;

export type CreateIncomePayload = {
  source: string;
  amount: number;
  date: string;
  category: IncomeCategory;
  paymentMode: PaymentMode;
  payer?: string;
  destination?: Destination;
  reason?: string;
  reference?: string;
  taxPaid?: number;
  isRecurring?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  notes?: string;
};

export type UpdateIncomePayload = Partial<CreateIncomePayload>;

export type CreateExpensePayload = {
  title: string;
  /**
   * Omitted on an expense linked to a loan, whose amount is read from that loan's
   * amortisation. Sending one alongside `loanId` is refused by the API.
   */
  amount?: number;
  date: string;
  /** Omitted on a linked expense, which is an `installment` by definition. */
  category?: ExpenseCategory;
  installmentType?: InstallmentType;
  /**
   * The loan this is an instalment of. With it, the three fields above are derived rather than
   * stored, and this record becomes a link plus a month plus the user's own labelling.
   */
  loanId?: string | null;
  paymentMode: PaymentMode;
  bankId?: string | null;
  cardId?: string | null;
  destination?: Destination;
  merchant?: string;
  reason?: string;
  reference?: string;
  isEssential?: boolean;
  notes?: string;
};

export type UpdateExpensePayload = Partial<CreateExpensePayload>;

export type CreateCardPayload = {
  title: string;
  cardType: CardType;
  bankId: string;
  /** Exactly four digits, as a string so a card ending `0123` keeps its leading zero. */
  last4: string;
  expiryMonth?: number;
  expiryYear?: number;
  /** Required on a credit card, and absent on a debit card. */
  billGenerationDay?: number;
  billDueDay?: number;
  creditLimit?: number;
  status?: CardStatus;
  notes?: string;
};

export type UpdateCardPayload = Partial<CreateCardPayload>;

/**
 * A bill's `generationDate`, `dueDate` and `expenseId` are server-owned and never sent.
 *
 * `paymentDate` and `paymentSource` go together: both present marks the bill paid, both
 * absent leaves it pending, and one without the other is refused.
 */
export type CreateCardBillPayload = {
  /** `YYYY-MM`. */
  month: string;
  amount: number;
  minimumDue?: number;
  paymentDate?: string;
  paymentSource?: CardPaymentSource;
  /** Left out, a paid bill counts as paid in full. */
  paymentType?: CardBillPaymentType;
  /** Required with `total_outstanding`, and refused otherwise. */
  totalOutstanding?: number;
  notes?: string;
};

export type UpdateCardBillPayload = Partial<CreateCardBillPayload>;

export type CreateGoalPayload = {
  title: string;
  targetAmount: number;
  targetDate: string;
  currentAmount?: number;
  monthlyContribution?: number;
  category?: GoalCategory;
  priority?: GoalPriority;
  status?: GoalStatus;
  description?: string;
  notes?: string;
};

export type UpdateGoalPayload = Partial<CreateGoalPayload>;
export type LinkedRecord = { id: string; title: string; };

export type Bank = RecordTimestamps & {
  name: string;
  logoKey: string | null;
  branch: string | null;
  accountLast4: string;
  accountHolderName: string;
  accountType: AccountType;
  notes: string | null;
  linkedDebitCards: LinkedRecord[];
  linkedCreditCards: LinkedRecord[];
  linkedFDs: LinkedRecord[];
  linkedRDs: LinkedRecord[];
};

export type CreateBankPayload = {
  name: string;
  logoKey?: string;
  branch?: string;
  accountLast4: string;
  accountHolderName: string;
  accountType?: AccountType;
  notes?: string;
};
export type UpdateBankPayload = Partial<CreateBankPayload>;

export type Merchant = RecordTimestamps & {
  name: string;
  location: string | null;
  type: MerchantType;
  notes: string | null;
};
export type CreateMerchantPayload = {
  name: string;
  location?: string;
  type?: MerchantType;
  notes?: string;
};
export type UpdateMerchantPayload = Partial<CreateMerchantPayload>;

export type Contact = RecordTimestamps & {
  name: string;
  mobile: string | null;
  email: string | null;
  city: string | null;
  country: string;
  relationship: Relationship;
  notes: string | null;
};
export type CreateContactPayload = {
  name: string;
  mobile?: string;
  email?: string;
  city?: string;
  country?: string;
  relationship?: Relationship;
  notes?: string;
};
export type UpdateContactPayload = Partial<CreateContactPayload>;

export type TagCategory = {
  id: TagId;
  label: string;
  description: string;
  icon: string;
  subtags: { id: SubtagId; label: string; icon: string }[];
};

export type RecurringItem = RecordTimestamps & {
  title: string;
  anchorDate: string;
  frequency: RecurrenceFrequency;
  /** The due day: 1–31 for a month-based item, 1–7 from Sunday for a weekly one. */
  frequencyDay: number | null;
  /** The day of the month the bill is generated, when that is not the due day. */
  billDay: number | null;
  /** Whether marking a cycle done takes a payment, which is then recorded as an expense. */
  requiresPayment: boolean;
  amountMode: AmountMode;
  fixedAmount: number | null;
  counterpartyKind: CounterpartyKind | null;
  counterpartyId: string | null;
  tagId: TagId | null;
  subtagId: SubtagId | null;
  dueReminder: ReminderOffset;
  stopReminder: ReminderOffset;
  status: RecurringStatus;
  notes: string | null;
  nextDueDate: string | null;
  nextBillDate: string | null;
  daysUntilDue: number | null;
  dueState: DueState;
  paymentCount: number;
};

export type RecurringPayment = RecordTimestamps & {
  recurringItemId: string;
  /** The cycle it settles, `YYYY-MM-DD`. */
  dueDate: string;
  /** Integer paise, or `null` for an item that takes no payment. */
  amount: number | null;
  paymentDate: string;
  paymentSource: PaymentSource | null;
  bankId: string | null;
  cardId: string | null;
  upiApp: UpiApp | null;
  /** The `/expenses` record made of the payment. */
  expenseId: string | null;
  notes: string | null;
};

/** One cycle that was paid or skipped. Amounts are integer paise. */
export type RecurringHistoryEntry = {
  /** The payment that settles a paid cycle, which is what undoes it. */
  paymentId: string | null;
  dueDate: string;
  status: "done" | "skipped";
  amount: number | null;
  paidOn: string | null;
  paymentSource: PaymentSource | null;
  bankName: string | null;
  cardTitle: string | null;
  upiApp: UpiApp | null;
  expenseId: string | null;
};

export type CreateRecurringItemPayload = {
  title: string;
  anchorDate?: string;
  frequency: RecurrenceFrequency;
  frequencyDay?: number | null;
  billDay?: number | null;
  requiresPayment?: boolean;
  amountMode?: AmountMode;
  fixedAmount?: number | null;
  counterpartyKind?: CounterpartyKind | null;
  counterpartyId?: string | null;
  tagId?: TagId | null;
  subtagId?: SubtagId | null;
  dueReminder?: ReminderOffset;
  stopReminder?: ReminderOffset;
  status?: RecurringStatus;
  notes?: string | null;
};
export type UpdateRecurringItemPayload = Partial<CreateRecurringItemPayload>;

/**
 * Marking a cycle done. An item that requires payment takes the details of its expense; one that does
 * not takes only the date, and the rest stays empty.
 */
export type CreateRecurringPaymentPayload = {
  dueDate?: string;
  paymentDate?: string;
  amount?: number;
  paymentSource?: PaymentSource;
  bankId?: string | null;
  cardId?: string | null;
  upiApp?: UpiApp | null;
  category?: ExpenseCategory;
  destination?: Destination;
  merchant?: string;
  reason?: string;
  reference?: string;
  isEssential?: boolean;
  notes?: string;
};

export type Transaction = {
  id: string;
  type: "expense" | "income";
  title?: string | null;
  source?: string | null;
  amount: number | null;
  date: string;
  category?: string | null;
  paymentMode?: PaymentSource;
  merchant?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};

/** The answer of `GET /transactions/summary`. Amounts are integer paise. */
export type TransactionsSummary = {
  months: {
    month: string;
    expenseAmount: number;
    incomeAmount: number;
    netAmount: number;
    count: number;
  }[];
  totals: {
    expenseAmount: number;
    incomeAmount: number;
    netAmount: number;
    /** Card bills paid, left out of the expenses because the purchases are counted already. */
    cardBillAmount: number;
    count: number;
  };
};
