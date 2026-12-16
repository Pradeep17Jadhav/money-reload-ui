import type { ElementType } from "react";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import AutoGraphRoundedIcon from "@mui/icons-material/AutoGraphRounded";
import BeachAccessRoundedIcon from "@mui/icons-material/BeachAccessRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import ChildCareRoundedIcon from "@mui/icons-material/ChildCareRounded";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import ElderlyRoundedIcon from "@mui/icons-material/ElderlyRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import FlagRoundedIcon from "@mui/icons-material/FlagRounded";
import HomeWorkRoundedIcon from "@mui/icons-material/HomeWorkRounded";
import HouseRoundedIcon from "@mui/icons-material/HouseRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import PercentRoundedIcon from "@mui/icons-material/PercentRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import WorkHistoryRoundedIcon from "@mui/icons-material/WorkHistoryRounded";
import WalletRoundedIcon from "@mui/icons-material/WalletRounded";
import CardGiftcardRoundedIcon from "@mui/icons-material/CardGiftcardRounded";

/**
 * Every calculator the site offers, in one list.
 *
 * Menus, the calculators hub, the command palette, related-calculator rows and the footer
 * all read from here, so a new calculator is registered once and shows up everywhere.
 */

export type CalculatorCategory =
  | "Investing"
  | "Saving"
  | "Retirement"
  | "Planning"
  | "Borrowing"
  | "Tax & salary";

export const CALCULATOR_CATEGORY_ORDER: CalculatorCategory[] = [
  "Investing",
  "Saving",
  "Retirement",
  "Planning",
  "Borrowing",
  "Tax & salary",
];

/** Where a calculator applies: everywhere, or only to Indian rupee visitors. */
export type CalculatorRegion = "all" | "IN";

export type CalculatorEntry = {
  path: string;
  /** Full name, e.g. "PPF calculator". */
  name: string;
  /** Short label for dense menus, e.g. "PPF". */
  shortName: string;
  description: string;
  category: CalculatorCategory;
  icon: ElementType;
  region: CalculatorRegion;
  /** Extra words the search should match. */
  keywords?: string;
  /** Added in v2; shown with a "New" tag for a while. */
  isNew?: boolean;
};

export const CALCULATORS: CalculatorEntry[] = [
  // Investing
  {
    path: "/sip-calculator",
    name: "SIP calculator",
    shortName: "SIP",
    description: "Monthly investing with step-ups",
    category: "Investing",
    icon: TrendingUpRoundedIcon,
    region: "all",
    keywords: "mutual fund systematic investment plan step up",
  },
  {
    path: "/lumpsum-calculator",
    name: "Lumpsum calculator",
    shortName: "Lumpsum",
    description: "One-time investment growth",
    category: "Investing",
    icon: SavingsRoundedIcon,
    region: "all",
    keywords: "one time mutual fund",
  },
  {
    path: "/swp-calculator",
    name: "SWP calculator",
    shortName: "SWP",
    description: "Monthly withdrawals from a corpus",
    category: "Investing",
    icon: PaymentsRoundedIcon,
    region: "all",
    keywords: "systematic withdrawal plan income pension drawdown",
    isNew: true,
  },
  {
    path: "/cagr-calculator",
    name: "CAGR calculator",
    shortName: "CAGR",
    description: "Annual growth rate between two values",
    category: "Investing",
    icon: ShowChartRoundedIcon,
    region: "all",
    keywords: "compound annual growth rate return",
    isNew: true,
  },
  // Saving
  {
    path: "/fd-calculator",
    name: "Fixed deposit calculator",
    shortName: "Fixed Deposit",
    description: "Maturity value and interest",
    category: "Saving",
    icon: AccountBalanceRoundedIcon,
    region: "all",
    keywords: "fd bank deposit",
  },
  {
    path: "/rd-calculator",
    name: "Recurring deposit calculator",
    shortName: "Recurring Deposit",
    description: "Monthly deposit returns",
    category: "Saving",
    icon: EventRepeatRoundedIcon,
    region: "all",
    keywords: "rd bank deposit",
  },
  {
    path: "/ppf-calculator",
    name: "PPF calculator",
    shortName: "PPF",
    description: "15-year Public Provident Fund",
    category: "Saving",
    icon: ShieldRoundedIcon,
    region: "IN",
    keywords: "public provident fund tax free",
    isNew: true,
  },
  {
    path: "/sukanya-samriddhi-calculator",
    name: "Sukanya Samriddhi calculator",
    shortName: "Sukanya Samriddhi",
    description: "SSY maturity for your daughter",
    category: "Saving",
    icon: ChildCareRoundedIcon,
    region: "IN",
    keywords: "ssy girl child daughter",
    isNew: true,
  },
  {
    path: "/compound-interest-calculator",
    name: "Compound interest calculator",
    shortName: "Compound Interest",
    description: "Interest on interest, any frequency",
    category: "Saving",
    icon: AutoGraphRoundedIcon,
    region: "all",
    keywords: "ci compounding",
    isNew: true,
  },
  {
    path: "/simple-interest-calculator",
    name: "Simple interest calculator",
    shortName: "Simple Interest",
    description: "Interest on the principal only",
    category: "Saving",
    icon: PercentRoundedIcon,
    region: "all",
    keywords: "si",
    isNew: true,
  },
  // Retirement
  {
    path: "/retirement-calculator",
    name: "Retirement planner",
    shortName: "Retirement",
    description: "Corpus and monthly saving you need",
    category: "Retirement",
    icon: BeachAccessRoundedIcon,
    region: "all",
    keywords: "retire corpus fire pension",
    isNew: true,
  },
  {
    path: "/epf-calculator",
    name: "EPF calculator",
    shortName: "EPF",
    description: "Provident fund balance at retirement",
    category: "Retirement",
    icon: WorkHistoryRoundedIcon,
    region: "IN",
    keywords: "employee provident fund pf",
    isNew: true,
  },
  {
    path: "/nps-calculator",
    name: "NPS calculator",
    shortName: "NPS",
    description: "Pension corpus and monthly annuity",
    category: "Retirement",
    icon: ElderlyRoundedIcon,
    region: "IN",
    keywords: "national pension system annuity",
    isNew: true,
  },
  // Planning
  {
    path: "/goal-planner",
    name: "Goal planner",
    shortName: "Goal",
    description: "SIP or lump sum to reach a goal",
    category: "Planning",
    icon: FlagRoundedIcon,
    region: "all",
    keywords: "target education house car wedding",
    isNew: true,
  },
  {
    path: "/inflation-calculator",
    name: "Inflation calculator",
    shortName: "Inflation",
    description: "Future cost and purchasing power",
    category: "Planning",
    icon: TrendingDownRoundedIcon,
    region: "all",
    keywords: "purchasing power future value price rise",
    isNew: true,
  },
  // Borrowing
  {
    path: "/loan-emi-calculator",
    name: "Loan EMI calculator",
    shortName: "Loan",
    description: "EMI, tenure or rate, with prepayments",
    category: "Borrowing",
    icon: CalculateRoundedIcon,
    region: "all",
    keywords: "emi home car loan amortisation prepayment",
  },
  {
    path: "/mortgage-calculator",
    name: "Mortgage calculator",
    shortName: "Mortgage",
    description: "Home loan repayments",
    category: "Borrowing",
    icon: HomeWorkRoundedIcon,
    region: "all",
    keywords: "home loan house",
  },
  {
    path: "/personal-loan-calculator",
    name: "Personal loan calculator",
    shortName: "Personal Loan",
    description: "Compare personal loan EMIs",
    category: "Borrowing",
    icon: WalletRoundedIcon,
    region: "all",
    keywords: "emi",
  },
  {
    path: "/credit-card-payoff-calculator",
    name: "Credit card payoff calculator",
    shortName: "Credit Card Payoff",
    description: "Months to clear a card balance",
    category: "Borrowing",
    icon: CreditCardRoundedIcon,
    region: "all",
    keywords: "debt revolving interest apr",
    isNew: true,
  },
  // Tax & salary
  {
    path: "/income-tax-calculator",
    name: "Income tax calculator",
    shortName: "Income Tax",
    description: "Old vs new regime",
    category: "Tax & salary",
    icon: ReceiptLongRoundedIcon,
    region: "IN",
    keywords: "itr slab regime",
  },
  {
    path: "/hra-calculator",
    name: "HRA exemption calculator",
    shortName: "HRA",
    description: "Tax-free part of your HRA",
    category: "Tax & salary",
    icon: HouseRoundedIcon,
    region: "IN",
    keywords: "house rent allowance exemption",
    isNew: true,
  },
  {
    path: "/gratuity-calculator",
    name: "Gratuity calculator",
    shortName: "Gratuity",
    description: "Gratuity due when you leave",
    category: "Tax & salary",
    icon: CardGiftcardRoundedIcon,
    region: "IN",
    keywords: "resignation retirement employer",
    isNew: true,
  },
  {
    path: "/gst-calculator",
    name: "GST calculator",
    shortName: "GST",
    description: "Add or remove GST from a price",
    category: "Tax & salary",
    icon: LocalOfferRoundedIcon,
    region: "IN",
    keywords: "goods services tax cgst sgst",
    isNew: true,
  },
];

export const CALCULATORS_HUB_PATH = "/calculators";

/** The most used calculators, for short lists such as the mobile menu and the footer. */
export const POPULAR_CALCULATOR_PATHS = [
  "/sip-calculator",
  "/loan-emi-calculator",
  "/income-tax-calculator",
  "/fd-calculator",
  "/ppf-calculator",
  "/goal-planner",
  "/retirement-calculator",
];

/** The calculators that apply to a visitor's currency, in catalog order. */
export const calculatorsFor = (isINR: boolean): CalculatorEntry[] =>
  CALCULATORS.filter((entry) => entry.region === "all" || isINR);

export const findCalculator = (path: string | null | undefined) =>
  CALCULATORS.find((entry) => entry.path === path);

export type CalculatorGroup = {
  category: CalculatorCategory;
  entries: CalculatorEntry[];
};

/** Entries shelved by category, in display order, empty categories dropped. */
export const groupCalculators = (entries: CalculatorEntry[]): CalculatorGroup[] =>
  CALCULATOR_CATEGORY_ORDER.map((category) => ({
    category,
    entries: entries.filter((entry) => entry.category === category),
  })).filter((group) => group.entries.length > 0);

/** A few calculators in the same category first, then the most popular ones. */
export const relatedCalculators = (
  path: string,
  entries: CalculatorEntry[],
  limit = 6,
): CalculatorEntry[] => {
  const current = findCalculator(path);
  const others = entries.filter((entry) => entry.path !== path);
  const sameCategory = current
    ? others.filter((entry) => entry.category === current.category)
    : [];
  const rest = others.filter((entry) => !sameCategory.includes(entry));
  return [...sameCategory, ...rest].slice(0, limit);
};
