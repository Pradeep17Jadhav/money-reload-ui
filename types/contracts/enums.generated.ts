// AUTO-GENERATED from contracts/moneyreload.contract.json. Do not edit by hand.
// Run 'npm run contracts:generate' in money-reload-server after changing the contract.
// Contract version: 2.

export const SalaryComponent = {
  BASIC: "basic",
  DEARNESS_ALLOWANCE: "dearness_allowance",
  HRA: "hra",
  SPECIAL_ALLOWANCE: "special_allowance",
  CONVEYANCE: "conveyance",
  LEAVE_TRAVEL: "leave_travel",
  MEDICAL: "medical",
  FOOD: "food",
  EDUCATION: "education",
  CITY_COMPENSATORY: "city_compensatory",
  OTHER: "other"
} as const;
export type SalaryComponent = (typeof SalaryComponent)[keyof typeof SalaryComponent];

export const SalaryDeduction = {
  PROFESSIONAL_TAX: "professional_tax",
  INCOME_TAX: "income_tax",
  INSURANCE: "insurance",
  OTHER: "other"
} as const;
export type SalaryDeduction = (typeof SalaryDeduction)[keyof typeof SalaryDeduction];

export const BonusType = {
  PERFORMANCE: "performance",
  ANNUAL: "annual",
  FESTIVAL: "festival",
  JOINING: "joining",
  RETENTION: "retention",
  VARIABLE_PAY: "variable_pay",
  OTHER: "other"
} as const;
export type BonusType = (typeof BonusType)[keyof typeof BonusType];

export const GoldKind = {
  COIN: "coin",
  BAR: "bar",
  ORNAMENT: "ornament",
  DIGITAL: "digital",
  SOVEREIGN_BOND: "sovereign_bond"
} as const;
export type GoldKind = (typeof GoldKind)[keyof typeof GoldKind];

export const GoldMarking = {
  HALLMARK: "hallmark",
  KDM: "kdm",
  UNMARKED: "unmarked"
} as const;
export type GoldMarking = (typeof GoldMarking)[keyof typeof GoldMarking];

export const NetWorthKind = {
  BANK_BALANCE: "bank_balance",
  CASH: "cash",
  PROPERTY: "property",
  VEHICLE: "vehicle",
  INSURANCE: "insurance",
  MONEY_LENT: "money_lent",
  OTHER_ASSET: "other_asset",
  MONEY_BORROWED: "money_borrowed",
  TAX_DUE: "tax_due",
  OTHER_DEBT: "other_debt"
} as const;
export type NetWorthKind = (typeof NetWorthKind)[keyof typeof NetWorthKind];

export const LoanType = {
  PERSONAL: "personal",
  HOME: "home",
  VEHICLE: "vehicle",
  EDUCATION: "education",
  BUSINESS: "business",
  MORTGAGE: "mortgage",
  GOLD: "gold",
  CREDIT_CARD: "credit_card",
  OTHER: "other"
} as const;
export type LoanType = (typeof LoanType)[keyof typeof LoanType];

export const InterestType = {
  FIXED: "fixed",
  FLOATING: "floating",
  REDUCING_BALANCE: "reducing_balance",
  SIMPLE: "simple"
} as const;
export type InterestType = (typeof InterestType)[keyof typeof InterestType];

export const LoanStatus = {
  ACTIVE: "active",
  CLOSED: "closed",
  PREPAID: "prepaid",
  FORECLOSED: "foreclosed",
  OVERDUE: "overdue"
} as const;
export type LoanStatus = (typeof LoanStatus)[keyof typeof LoanStatus];

export const UpiApp = {
  GPAY: "gpay",
  PHONEPE: "phonepe",
  PAYTM: "paytm",
  CRED: "cred",
  BANK_APP: "bank_app",
  BHIM: "bhim",
  AMAZON_PAY: "amazon_pay",
  WHATSAPP: "whatsapp",
  OTHER: "other"
} as const;
export type UpiApp = (typeof UpiApp)[keyof typeof UpiApp];

export const PaymentSource = {
  CASH: "cash",
  CHEQUE: "cheque",
  UPI: "upi",
  NEFT: "neft",
  IMPS: "imps",
  NACH: "nach",
  NET_BANKING: "net_banking",
  CARD: "card",
  DD: "dd",
  PHONEPE: "phonepe",
  GPAY: "gpay",
  PAYTM: "paytm",
  CRED: "cred",
  BANK_APP: "bank_app",
  OTHER: "other"
} as const;
export type PaymentSource = (typeof PaymentSource)[keyof typeof PaymentSource];

export const Destination = {
  BANK_ACCOUNT: "bank_account",
  WALLET: "wallet",
  CASH: "cash",
  CARD: "card",
  INVESTMENT: "investment",
  OTHER: "other"
} as const;
export type Destination = (typeof Destination)[keyof typeof Destination];

export const CardType = {
  CREDIT: "credit",
  DEBIT: "debit"
} as const;
export type CardType = (typeof CardType)[keyof typeof CardType];

export const CardStatus = {
  ACTIVE: "active",
  BLOCKED: "blocked",
  EXPIRED: "expired",
  CLOSED: "closed"
} as const;
export type CardStatus = (typeof CardStatus)[keyof typeof CardStatus];

export const CardBillPaymentType = {
  MINIMUM_DUE: "minimum_due",
  FULL_BILL: "full_bill",
  TOTAL_OUTSTANDING: "total_outstanding"
} as const;
export type CardBillPaymentType = (typeof CardBillPaymentType)[keyof typeof CardBillPaymentType];

export const RecurrenceFrequency = {
  DAILY: "daily",
  WEEKLY: "weekly",
  BIWEEKLY: "biweekly",
  MONTHLY: "monthly",
  BIMONTHLY: "bimonthly",
  QUARTERLY: "quarterly",
  HALF_YEARLY: "half_yearly",
  YEARLY: "yearly"
} as const;
export type RecurrenceFrequency = (typeof RecurrenceFrequency)[keyof typeof RecurrenceFrequency];

export const InstallmentStatus = {
  COMPLETED: "completed",
  NOT_REQUIRED: "not_required"
} as const;
export type InstallmentStatus = (typeof InstallmentStatus)[keyof typeof InstallmentStatus];

export const InvestmentType = {
  FD: "fd",
  RD: "rd",
  SIP: "sip",
  LUMPSUM: "lumpsum",
  PPF: "ppf",
  EPF: "epf",
  NPS: "nps",
  SAVINGS: "savings",
  BONDS: "bonds",
  NSC: "nsc",
  TLW: "tlw",
  STOCKS: "stocks",
  MUTUAL_FUND: "mutual_fund",
  GOLD: "gold",
  REAL_ESTATE: "real_estate",
  CRYPTO: "crypto",
  OTHER: "other"
} as const;
export type InvestmentType = (typeof InvestmentType)[keyof typeof InvestmentType];

export const InvestmentStatus = {
  ACTIVE: "active",
  MATURED: "matured",
  CLOSED: "closed"
} as const;
export type InvestmentStatus = (typeof InvestmentStatus)[keyof typeof InvestmentStatus];

export const CompoundingFrequency = {
  YEARLY: 1,
  HALF_YEARLY: 2,
  QUARTERLY: 4,
  MONTHLY: 12
} as const;
export type CompoundingFrequency = (typeof CompoundingFrequency)[keyof typeof CompoundingFrequency];

export const GoalPriority = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical"
} as const;
export type GoalPriority = (typeof GoalPriority)[keyof typeof GoalPriority];

export const GoalStatus = {
  ACTIVE: "active",
  ACHIEVED: "achieved",
  PAUSED: "paused",
  CANCELLED: "cancelled",
  EXPIRED: "expired"
} as const;
export type GoalStatus = (typeof GoalStatus)[keyof typeof GoalStatus];

export const RecurringStatus = {
  ACTIVE: "active",
  PAUSED: "paused",
  STOPPED: "stopped"
} as const;
export type RecurringStatus = (typeof RecurringStatus)[keyof typeof RecurringStatus];

export const DueState = {
  UPCOMING: "upcoming",
  OVERDUE: "overdue",
  PAID: "paid"
} as const;
export type DueState = (typeof DueState)[keyof typeof DueState];

export const DueGroup = {
  EVERYDAY: "everyday",
  WEEKLY: "weekly",
  BIWEEKLY: "biweekly",
  MONTHLY: "monthly",
  BIMONTHLY: "bimonthly",
  QUARTERLY: "quarterly",
  HALF_YEARLY: "half_yearly",
  YEARLY: "yearly"
} as const;
export type DueGroup = (typeof DueGroup)[keyof typeof DueGroup];

export const AmountMode = {
  FIXED: "fixed",
  VARIABLE: "variable"
} as const;
export type AmountMode = (typeof AmountMode)[keyof typeof AmountMode];

export const ReminderOffset = {
  NEVER: "never",
  ONE_DAY: "1_day",
  THREE_DAYS: "3_days",
  FIVE_DAYS: "5_days",
  SEVEN_DAYS: "7_days",
  TEN_DAYS: "10_days",
  FOURTEEN_DAYS: "14_days"
} as const;
export type ReminderOffset = (typeof ReminderOffset)[keyof typeof ReminderOffset];

export const ReminderKind = {
  BILL: "bill",
  EVENT: "event",
  TASK: "task"
} as const;
export type ReminderKind = (typeof ReminderKind)[keyof typeof ReminderKind];

export const ReminderColor = {
  RED: "red",
  ORANGE: "orange",
  AMBER: "amber",
  GREEN: "green",
  TEAL: "teal",
  BLUE: "blue",
  INDIGO: "indigo",
  PURPLE: "purple",
  PINK: "pink",
  GRAY: "gray"
} as const;
export type ReminderColor = (typeof ReminderColor)[keyof typeof ReminderColor];

export const DueSource = {
  CARD_STATEMENT: "card_statement",
  CARD_DUE: "card_due",
  RECURRING: "recurring",
  RECURRING_STATEMENT: "recurring_statement",
  LOAN_EMI: "loan_emi",
  INVESTMENT: "investment",
  FUND_SIP: "fund_sip",
  REMINDER: "reminder",
  LOAN_PAYMENT: "loan_payment"
} as const;
export type DueSource = (typeof DueSource)[keyof typeof DueSource];

export const DueAlertUnit = {
  HOURS: "hours",
  DAYS: "days",
  WEEKS: "weeks"
} as const;
export type DueAlertUnit = (typeof DueAlertUnit)[keyof typeof DueAlertUnit];

export const DueStatus = {
  UPCOMING: "upcoming",
  OVERDUE: "overdue",
  DONE: "done",
  SKIPPED: "skipped",
  PAST: "past"
} as const;
export type DueStatus = (typeof DueStatus)[keyof typeof DueStatus];

export const DueMarkStatus = {
  DONE: "done",
  SKIPPED: "skipped"
} as const;
export type DueMarkStatus = (typeof DueMarkStatus)[keyof typeof DueMarkStatus];

export const CounterpartyKind = {
  MERCHANT: "merchant",
  CONTACT: "contact",
  BANK: "bank"
} as const;
export type CounterpartyKind = (typeof CounterpartyKind)[keyof typeof CounterpartyKind];

export const EntityType = {
  BANK: "bank",
  MERCHANT: "merchant",
  CONTACT: "contact"
} as const;
export type EntityType = (typeof EntityType)[keyof typeof EntityType];

export const MerchantType = {
  STORE: "store",
  ONLINE: "online",
  SERVICE: "service",
  OTHER: "other"
} as const;
export type MerchantType = (typeof MerchantType)[keyof typeof MerchantType];

export const Relationship = {
  PARENT: "parent",
  SPOUSE: "spouse",
  CHILD: "child",
  FRIEND: "friend",
  COLLEAGUE: "colleague",
  OTHER: "other"
} as const;
export type Relationship = (typeof Relationship)[keyof typeof Relationship];

export const AccountType = {
  SAVINGS: "savings",
  CURRENT: "current",
  SALARY: "salary",
  OTHER: "other"
} as const;
export type AccountType = (typeof AccountType)[keyof typeof AccountType];

export const LoanPaymentFrequency = {
  DAILY: "daily",
  WEEKLY: "weekly",
  BIWEEKLY: "biweekly",
  MONTHLY: "monthly"
} as const;
export type LoanPaymentFrequency = (typeof LoanPaymentFrequency)[keyof typeof LoanPaymentFrequency];

export const SALARY_COMPONENTS = [
  "basic",
  "dearness_allowance",
  "hra",
  "special_allowance",
  "conveyance",
  "leave_travel",
  "medical",
  "food",
  "education",
  "city_compensatory",
  "other"
] as const;

export const SALARY_DEDUCTIONS = [
  "professional_tax",
  "income_tax",
  "insurance",
  "other"
] as const;

export const BONUS_TYPES = [
  "performance",
  "annual",
  "festival",
  "joining",
  "retention",
  "variable_pay",
  "other"
] as const;

export const GOLD_KINDS = [
  "coin",
  "bar",
  "ornament",
  "digital",
  "sovereign_bond"
] as const;

export const GOLD_MARKINGS = [
  "hallmark",
  "kdm",
  "unmarked"
] as const;

export const NET_WORTH_KINDS = [
  "bank_balance",
  "cash",
  "property",
  "vehicle",
  "insurance",
  "money_lent",
  "other_asset",
  "money_borrowed",
  "tax_due",
  "other_debt"
] as const;

export const LOAN_TYPES = [
  "personal",
  "home",
  "vehicle",
  "education",
  "business",
  "mortgage",
  "gold",
  "credit_card",
  "other"
] as const;

export const INTEREST_TYPES = [
  "fixed",
  "floating",
  "reducing_balance",
  "simple"
] as const;

export const LOAN_STATUSES = [
  "active",
  "closed",
  "prepaid",
  "foreclosed",
  "overdue"
] as const;

export const UPI_APPS = [
  "gpay",
  "phonepe",
  "paytm",
  "cred",
  "bank_app",
  "bhim",
  "amazon_pay",
  "whatsapp",
  "other"
] as const;

export const PAYMENT_SOURCES = [
  "cash",
  "cheque",
  "upi",
  "neft",
  "imps",
  "nach",
  "net_banking",
  "card",
  "dd",
  "phonepe",
  "gpay",
  "paytm",
  "cred",
  "bank_app",
  "other"
] as const;

export const DESTINATIONS = [
  "bank_account",
  "wallet",
  "cash",
  "card",
  "investment",
  "other"
] as const;

export const CARD_TYPES = [
  "credit",
  "debit"
] as const;

export const CARD_STATUSES = [
  "active",
  "blocked",
  "expired",
  "closed"
] as const;

export const CARD_BILL_PAYMENT_TYPES = [
  "minimum_due",
  "full_bill",
  "total_outstanding"
] as const;

export const RECURRENCE_FREQUENCIES = [
  "daily",
  "weekly",
  "biweekly",
  "monthly",
  "bimonthly",
  "quarterly",
  "half_yearly",
  "yearly"
] as const;

export const INSTALLMENT_STATUSES = [
  "completed",
  "not_required"
] as const;

export const INVESTMENT_TYPES = [
  "fd",
  "rd",
  "sip",
  "lumpsum",
  "ppf",
  "epf",
  "nps",
  "savings",
  "bonds",
  "nsc",
  "tlw",
  "stocks",
  "mutual_fund",
  "gold",
  "real_estate",
  "crypto",
  "other"
] as const;

export const INVESTMENT_STATUSES = [
  "active",
  "matured",
  "closed"
] as const;

export const COMPOUNDING_FREQUENCIES = [
  1,
  2,
  4,
  12
] as const;

export const GOAL_PRIORITIES = [
  "low",
  "medium",
  "high",
  "critical"
] as const;

export const GOAL_STATUSES = [
  "active",
  "achieved",
  "paused",
  "cancelled",
  "expired"
] as const;

export const RECURRING_STATUSES = [
  "active",
  "paused",
  "stopped"
] as const;

export const DUE_STATES = [
  "upcoming",
  "overdue",
  "paid"
] as const;

export const DUE_GROUPS = [
  "everyday",
  "weekly",
  "biweekly",
  "monthly",
  "bimonthly",
  "quarterly",
  "half_yearly",
  "yearly"
] as const;

export const AMOUNT_MODES = [
  "fixed",
  "variable"
] as const;

export const REMINDER_OFFSETS = [
  "never",
  "1_day",
  "3_days",
  "5_days",
  "7_days",
  "10_days",
  "14_days"
] as const;

export const REMINDER_KINDS = [
  "bill",
  "event",
  "task"
] as const;

export const REMINDER_COLORS = [
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "indigo",
  "purple",
  "pink",
  "gray"
] as const;

export const DUE_SOURCES = [
  "card_statement",
  "card_due",
  "recurring",
  "recurring_statement",
  "loan_emi",
  "investment",
  "fund_sip",
  "reminder",
  "loan_payment"
] as const;

export const DUE_ALERT_UNITS = [
  "hours",
  "days",
  "weeks"
] as const;

export const DUE_STATUSES = [
  "upcoming",
  "overdue",
  "done",
  "skipped",
  "past"
] as const;

export const DUE_MARK_STATUSES = [
  "done",
  "skipped"
] as const;

export const COUNTERPARTY_KINDS = [
  "merchant",
  "contact",
  "bank"
] as const;

export const ENTITY_TYPES = [
  "bank",
  "merchant",
  "contact"
] as const;

export const MERCHANT_TYPES = [
  "store",
  "online",
  "service",
  "other"
] as const;

export const RELATIONSHIPS = [
  "parent",
  "spouse",
  "child",
  "friend",
  "colleague",
  "other"
] as const;

export const ACCOUNT_TYPES = [
  "savings",
  "current",
  "salary",
  "other"
] as const;

export const LOAN_PAYMENT_FREQUENCIES = [
  "daily",
  "weekly",
  "biweekly",
  "monthly"
] as const;
