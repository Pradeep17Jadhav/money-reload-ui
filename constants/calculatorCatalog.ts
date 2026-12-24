import type { ElementType } from "react";
import ApartmentFilledIcon from "uireload/icons/ApartmentFilled";
import AutoGraphIcon from "uireload/icons/AutoGraph";
import BankFilledIcon from "uireload/icons/BankFilled";
import BanknotesFilledIcon from "uireload/icons/BanknotesFilled";
import CalculatorFilledIcon from "uireload/icons/CalculatorFilled";
import CompareArrowsIcon from "uireload/icons/CompareArrows";
import CreditCardFilledIcon from "uireload/icons/CreditCardFilled";
import ElderlyFilledIcon from "uireload/icons/ElderlyFilled";
import EventRepeatFilledIcon from "uireload/icons/EventRepeatFilled";
import FlagFilledIcon from "uireload/icons/FlagFilled";
import HandHeartFilledIcon from "uireload/icons/HandHeartFilled";
import HomeWorkFilledIcon from "uireload/icons/HomeWorkFilled";
import IdCardFilledIcon from "uireload/icons/IdCardFilled";
import KeyFilledIcon from "uireload/icons/KeyFilled";
import LineChartIcon from "uireload/icons/LineChart";
import LockClockFilledIcon from "uireload/icons/LockClockFilled";
import PercentIcon from "uireload/icons/Percent";
import PersonFilledIcon from "uireload/icons/PersonFilled";
import PiggyBankFilledIcon from "uireload/icons/PiggyBankFilled";
import PriceChangeFilledIcon from "uireload/icons/PriceChangeFilled";
import ReceiptLongFilledIcon from "uireload/icons/ReceiptLongFilled";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import UmbrellaFilledIcon from "uireload/icons/UmbrellaFilled";
import VerifiedFilledIcon from "uireload/icons/VerifiedFilled";
import WorkHistoryFilledIcon from "uireload/icons/WorkHistoryFilled";

/** The shelves calculators sit on, in display order. */
export const CALCULATOR_CATEGORIES = [
  "Investing",
  "Saving",
  "Retirement",
  "Borrowing",
  "Tax & salary",
  "Everyday maths",
] as const;

export type CalculatorCategory = (typeof CALCULATOR_CATEGORIES)[number];

/**
 * Where a calculator applies. "IN" tools model Indian schemes or tax rules and are only
 * offered when the visitor uses rupees. The loan tool is a "Mortgage" in dollars and a
 * "Loan EMI" everywhere else.
 */
export type CalculatorRegion = "any" | "IN" | "USD" | "notUSD";

export type CatalogEntry = {
  path: string;
  /** Full name for cards and page titles, e.g. "SIP Calculator". */
  title: string;
  /** Short name for menus, e.g. "SIP" or "Rent vs buy". */
  label: string;
  description: string;
  category: CalculatorCategory;
  icon: ElementType;
  region: CalculatorRegion;
  /** Extra words that should find it in search. */
  keywords?: string;
  /** Shown in the "Popular" row of the launcher. */
  popular?: boolean;
};

/** Every calculator MoneyReload offers. The one list every menu, search and hub reads. */
export const CALCULATOR_CATALOG: CatalogEntry[] = [
  // Investing
  {
    path: "/sip-calculator",
    title: "SIP Calculator",
    label: "SIP",
    description: "Monthly investing with step-ups",
    category: "Investing",
    icon: TrendingUpIcon,
    region: "any",
    keywords: "mutual fund systematic investment",
    popular: true,
  },
  {
    path: "/lumpsum-calculator",
    title: "Lumpsum Calculator",
    label: "Lumpsum",
    description: "One-time investment growth",
    category: "Investing",
    icon: PiggyBankFilledIcon,
    region: "any",
    keywords: "one time mutual fund",
  },
  {
    path: "/goal-sip-calculator",
    title: "Goal Planner",
    label: "Goal planner",
    description: "What to invest to reach a target",
    category: "Investing",
    icon: FlagFilledIcon,
    region: "any",
    keywords: "target goal reverse sip",
    popular: true,
  },
  {
    path: "/swp-calculator",
    title: "SWP Calculator",
    label: "SWP",
    description: "How long withdrawals will last",
    category: "Investing",
    icon: BanknotesFilledIcon,
    region: "any",
    keywords: "systematic withdrawal plan income",
  },
  {
    path: "/cagr-calculator",
    title: "CAGR Calculator",
    label: "CAGR",
    description: "Yearly growth rate of an investment",
    category: "Investing",
    icon: LineChartIcon,
    region: "any",
    keywords: "compound annual growth rate return",
  },
  // Saving
  {
    path: "/fd-calculator",
    title: "Fixed Deposit (FD) Calculator",
    label: "Fixed Deposit",
    description: "Maturity value and interest",
    category: "Saving",
    icon: BankFilledIcon,
    region: "any",
    keywords: "fd bank deposit",
  },
  {
    path: "/rd-calculator",
    title: "Recurring Deposit (RD) Calculator",
    label: "Recurring Deposit",
    description: "Monthly deposit returns",
    category: "Saving",
    icon: EventRepeatFilledIcon,
    region: "any",
    keywords: "rd bank deposit",
  },
  {
    path: "/ppf-calculator",
    title: "PPF Calculator",
    label: "PPF",
    description: "Public Provident Fund maturity",
    category: "Saving",
    icon: LockClockFilledIcon,
    region: "IN",
    keywords: "public provident fund tax free",
    popular: true,
  },
  {
    path: "/sukanya-samriddhi-calculator",
    title: "Sukanya Samriddhi Calculator",
    label: "Sukanya Samriddhi",
    description: "SSY maturity for a daughter",
    category: "Saving",
    icon: HandHeartFilledIcon,
    region: "IN",
    keywords: "ssy girl child",
  },
  // Retirement
  {
    path: "/retirement-calculator",
    title: "Retirement Planner",
    label: "Retirement planner",
    description: "Corpus and monthly savings needed",
    category: "Retirement",
    icon: UmbrellaFilledIcon,
    region: "any",
    keywords: "fire pension corpus",
    popular: true,
  },
  {
    path: "/epf-calculator",
    title: "EPF Calculator",
    label: "EPF",
    description: "Provident fund at retirement",
    category: "Retirement",
    icon: IdCardFilledIcon,
    region: "IN",
    keywords: "pf provident fund vpf employee",
  },
  {
    path: "/nps-calculator",
    title: "NPS Calculator",
    label: "NPS",
    description: "Pension, lump sum and annuity",
    category: "Retirement",
    icon: ElderlyFilledIcon,
    region: "IN",
    keywords: "national pension system annuity",
  },
  {
    path: "/gratuity-calculator",
    title: "Gratuity Calculator",
    label: "Gratuity",
    description: "Gratuity on leaving a job",
    category: "Retirement",
    icon: WorkHistoryFilledIcon,
    region: "IN",
    keywords: "salary service years",
  },
  // Borrowing
  {
    path: "/loan-emi-calculator",
    title: "Loan Calculator",
    label: "Loan EMI",
    description: "EMI, tenure or rate, with prepayments",
    category: "Borrowing",
    icon: CalculatorFilledIcon,
    region: "notUSD",
    keywords: "home car loan emi",
    popular: true,
  },
  {
    path: "/mortgage-calculator",
    title: "Mortgage Calculator",
    label: "Mortgage",
    description: "Monthly payment, with prepayments",
    category: "Borrowing",
    icon: HomeWorkFilledIcon,
    region: "USD",
    keywords: "home loan payment",
    popular: true,
  },
  {
    path: "/personal-loan-calculator",
    title: "Personal Loan Calculator",
    label: "Personal loan",
    description: "Personal loan EMI and interest",
    category: "Borrowing",
    icon: PersonFilledIcon,
    region: "any",
    keywords: "emi",
  },
  {
    path: "/loan-eligibility-calculator",
    title: "Loan Eligibility Calculator",
    label: "Loan eligibility",
    description: "How much you can borrow",
    category: "Borrowing",
    icon: VerifiedFilledIcon,
    region: "any",
    keywords: "home loan affordability foir income",
  },
  {
    path: "/prepay-vs-invest-calculator",
    title: "Prepay or Invest Calculator",
    label: "Prepay or invest",
    description: "Pay down the loan or invest the money",
    category: "Borrowing",
    icon: CompareArrowsIcon,
    region: "any",
    keywords: "prepayment part payment home loan",
  },
  {
    path: "/credit-card-payoff-calculator",
    title: "Credit Card Payoff Calculator",
    label: "Credit card payoff",
    description: "Months to clear a card balance",
    category: "Borrowing",
    icon: CreditCardFilledIcon,
    region: "any",
    keywords: "debt payoff interest",
  },
  {
    path: "/rent-vs-buy-calculator",
    title: "Rent vs Buy Calculator",
    label: "Rent vs buy",
    description: "Is buying a home worth it",
    category: "Borrowing",
    icon: ApartmentFilledIcon,
    region: "any",
    keywords: "house home rent buy",
  },
  // Tax & salary
  {
    path: "/income-tax-calculator",
    title: "Income Tax Calculator",
    label: "Income Tax",
    description: "Old vs new regime",
    category: "Tax & salary",
    icon: ReceiptLongFilledIcon,
    region: "IN",
    keywords: "tax slab regime",
    popular: true,
  },
  {
    path: "/hra-calculator",
    title: "HRA Exemption Calculator",
    label: "HRA exemption",
    description: "Tax-free part of your HRA",
    category: "Tax & salary",
    icon: KeyFilledIcon,
    region: "IN",
    keywords: "house rent allowance tax",
  },
  {
    path: "/gst-calculator",
    title: "GST Calculator",
    label: "GST",
    description: "Add or remove GST from a price",
    category: "Tax & salary",
    icon: PercentIcon,
    region: "IN",
    keywords: "goods services tax cgst sgst",
  },
  // Everyday maths
  {
    path: "/compound-interest-calculator",
    title: "Compound Interest Calculator",
    label: "Compound interest",
    description: "Interest on interest, any frequency",
    category: "Everyday maths",
    icon: AutoGraphIcon,
    region: "any",
    keywords: "simple interest",
  },
  {
    path: "/inflation-calculator",
    title: "Inflation Calculator",
    label: "Inflation",
    description: "Future cost and buying power",
    category: "Everyday maths",
    icon: PriceChangeFilledIcon,
    region: "any",
    keywords: "purchasing power future value",
  },
];

/** The calculators offered to a visitor using `currency`. */
export const catalogFor = ({
  currency,
  isINR,
}: {
  currency: string;
  isINR: boolean;
}): CatalogEntry[] => {
  const isUSD = currency === "USD";
  return CALCULATOR_CATALOG.filter(
    (entry) =>
      entry.region === "any" ||
      (entry.region === "IN" && isINR) ||
      (entry.region === "USD" && isUSD) ||
      (entry.region === "notUSD" && !isUSD),
  );
};

export const catalogEntry = (path: string): CatalogEntry | undefined =>
  CALCULATOR_CATALOG.find((entry) => entry.path === path);
