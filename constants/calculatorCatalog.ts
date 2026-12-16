import type { ElementType } from "react";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import ApartmentRoundedIcon from "@mui/icons-material/ApartmentRounded";
import AutoGraphRoundedIcon from "@mui/icons-material/AutoGraphRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import BeachAccessRoundedIcon from "@mui/icons-material/BeachAccessRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import CompareArrowsRoundedIcon from "@mui/icons-material/CompareArrowsRounded";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import ElderlyRoundedIcon from "@mui/icons-material/ElderlyRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import FlagRoundedIcon from "@mui/icons-material/FlagRounded";
import HomeWorkRoundedIcon from "@mui/icons-material/HomeWorkRounded";
import KeyRoundedIcon from "@mui/icons-material/KeyRounded";
import LockClockRoundedIcon from "@mui/icons-material/LockClockRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import PercentRoundedIcon from "@mui/icons-material/PercentRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import PriceChangeRoundedIcon from "@mui/icons-material/PriceChangeRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import VolunteerActivismRoundedIcon from "@mui/icons-material/VolunteerActivismRounded";
import WorkHistoryRoundedIcon from "@mui/icons-material/WorkHistoryRounded";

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
    icon: TrendingUpRoundedIcon,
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
    icon: SavingsRoundedIcon,
    region: "any",
    keywords: "one time mutual fund",
  },
  {
    path: "/goal-sip-calculator",
    title: "Goal Planner",
    label: "Goal planner",
    description: "What to invest to reach a target",
    category: "Investing",
    icon: FlagRoundedIcon,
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
    icon: PaymentsRoundedIcon,
    region: "any",
    keywords: "systematic withdrawal plan income",
  },
  {
    path: "/cagr-calculator",
    title: "CAGR Calculator",
    label: "CAGR",
    description: "Yearly growth rate of an investment",
    category: "Investing",
    icon: ShowChartRoundedIcon,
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
    icon: AccountBalanceRoundedIcon,
    region: "any",
    keywords: "fd bank deposit",
  },
  {
    path: "/rd-calculator",
    title: "Recurring Deposit (RD) Calculator",
    label: "Recurring Deposit",
    description: "Monthly deposit returns",
    category: "Saving",
    icon: EventRepeatRoundedIcon,
    region: "any",
    keywords: "rd bank deposit",
  },
  {
    path: "/ppf-calculator",
    title: "PPF Calculator",
    label: "PPF",
    description: "Public Provident Fund maturity",
    category: "Saving",
    icon: LockClockRoundedIcon,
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
    icon: VolunteerActivismRoundedIcon,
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
    icon: BeachAccessRoundedIcon,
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
    icon: BadgeRoundedIcon,
    region: "IN",
    keywords: "pf provident fund vpf employee",
  },
  {
    path: "/nps-calculator",
    title: "NPS Calculator",
    label: "NPS",
    description: "Pension, lump sum and annuity",
    category: "Retirement",
    icon: ElderlyRoundedIcon,
    region: "IN",
    keywords: "national pension system annuity",
  },
  {
    path: "/gratuity-calculator",
    title: "Gratuity Calculator",
    label: "Gratuity",
    description: "Gratuity on leaving a job",
    category: "Retirement",
    icon: WorkHistoryRoundedIcon,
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
    icon: CalculateRoundedIcon,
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
    icon: HomeWorkRoundedIcon,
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
    icon: PersonRoundedIcon,
    region: "any",
    keywords: "emi",
  },
  {
    path: "/loan-eligibility-calculator",
    title: "Loan Eligibility Calculator",
    label: "Loan eligibility",
    description: "How much you can borrow",
    category: "Borrowing",
    icon: VerifiedRoundedIcon,
    region: "any",
    keywords: "home loan affordability foir income",
  },
  {
    path: "/prepay-vs-invest-calculator",
    title: "Prepay or Invest Calculator",
    label: "Prepay or invest",
    description: "Pay down the loan or invest the money",
    category: "Borrowing",
    icon: CompareArrowsRoundedIcon,
    region: "any",
    keywords: "prepayment part payment home loan",
  },
  {
    path: "/credit-card-payoff-calculator",
    title: "Credit Card Payoff Calculator",
    label: "Credit card payoff",
    description: "Months to clear a card balance",
    category: "Borrowing",
    icon: CreditCardRoundedIcon,
    region: "any",
    keywords: "debt payoff interest",
  },
  {
    path: "/rent-vs-buy-calculator",
    title: "Rent vs Buy Calculator",
    label: "Rent vs buy",
    description: "Is buying a home worth it",
    category: "Borrowing",
    icon: ApartmentRoundedIcon,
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
    icon: ReceiptLongRoundedIcon,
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
    icon: KeyRoundedIcon,
    region: "IN",
    keywords: "house rent allowance tax",
  },
  {
    path: "/gst-calculator",
    title: "GST Calculator",
    label: "GST",
    description: "Add or remove GST from a price",
    category: "Tax & salary",
    icon: PercentRoundedIcon,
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
    icon: AutoGraphRoundedIcon,
    region: "any",
    keywords: "simple interest",
  },
  {
    path: "/inflation-calculator",
    title: "Inflation Calculator",
    label: "Inflation",
    description: "Future cost and buying power",
    category: "Everyday maths",
    icon: PriceChangeRoundedIcon,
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
