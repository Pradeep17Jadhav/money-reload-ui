export const BLOG_PATH = "/blog";
export const ABOUT_US_PATH = "/about-us";
export const PRIVACY_POLICY_PATH = "/privacy-policy";
export const TERMS_AND_CONDITIONS_PATH = "/terms-and-conditions";
export const LEGAL_PATH = "/legal-and-regulatory";
export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";

export enum PATHS {
  HOME_PAGE = "/",
  BLOG = "/blog",
  ABOUT_US = "/about-us",
  PRIVACY_POLICY = "/privacy-policy",
  TERMS_AND_CONDITIONS = "/terms-and-conditions",
  LEGAL = "/legal-and-regulatory",
  LOGIN = "/login",
  REGISTER = "/register",
  PROFILE = "/profile",
  LOANS = "/loans",
  INCOME = "/income",
  EXPENSES = "/expenses",
  CARDS = "/cards",
  INVESTMENTS = "/investments",
  GOALS = "/goals",
  RECURRING_DUES = "/recurringDues",
  RECURRING_ITEMS = "/recurringItems",
  RECURRING_ITEMS_NEW = "/recurringItems/new",
  MERCHANTS = "/merchants",
  CONTACTS = "/contacts",
  BANK_ACCOUNTS = "/bankAccounts",
  TRANSACTIONS = "/transactions",
  FD = "/fd",
  RD = "/rd",
  CREDIT_CARDS = "/creditCards",
  DEBIT_CARDS = "/debitCards",
}

export type PrivatePageGroup =
  | "Overview"
  | "Money"
  | "Recurring"
  | "Investments"
  | "Reference"
  | "General";

export type PrivatePage = {
  to: string;
  label: string;
  tooltip: string;
  group: PrivatePageGroup;
};

/**
 * The routes that require a session, with the copy both navigation surfaces share.
 *
 * One list rather than a path array plus a label lookup inside `AuthMenu`: the toolbar
 * and the account menu have to agree on which routes are private *and* what they are
 * called, and two parallel structures are how they drift apart.
 */
export const PRIVATE_PAGES: PrivatePage[] = [
  { to: PATHS.LOANS, label: "Loans", tooltip: "Loans you are tracking", group: "Money" },
  { to: PATHS.INCOME, label: "Income", tooltip: "Income you have recorded", group: "Money" },
  {
    to: PATHS.EXPENSES,
    label: "Expenses",
    tooltip: "Expenses you have recorded",
    group: "Money",
  },
  {
    to: PATHS.CARDS,
    label: "Cards",
    tooltip: "Cards and their monthly bills",
    group: "Money",
  },
  {
    to: PATHS.INVESTMENTS,
    label: "Investments",
    tooltip: "Savings and investments you hold",
    group: "Investments",
  },
  { to: PATHS.GOALS, label: "Goals", tooltip: "Goals you are saving towards", group: "Money" },
];

/**
 * The extended navigation set used by the new left-side drawer on desktop and the mobile tab bar.
 * Kept separate from `PRIVATE_PAGES` so the existing toolbar/AuthMenu behaviour (and its tests)
 * is unchanged.
 */
export const NAVIGATION_PAGES: PrivatePage[] = [
  ...PRIVATE_PAGES,
  { to: PATHS.FD, label: "Fixed Deposits", tooltip: "Fixed deposits you hold", group: "Investments" },
  { to: PATHS.RD, label: "Recurring Deposits", tooltip: "Recurring deposits you hold", group: "Investments" },
  { to: PATHS.CREDIT_CARDS, label: "Credit Cards", tooltip: "Credit cards and their bills", group: "Money" },
  { to: PATHS.DEBIT_CARDS, label: "Debit Cards", tooltip: "Debit cards you hold", group: "Money" },
  { to: PATHS.TRANSACTIONS, label: "Transactions", tooltip: "All transactions by date", group: "Money" },
  { to: PATHS.RECURRING_DUES, label: "Recurring Dues", tooltip: "Upcoming, overdue and paid dues", group: "Recurring" },
  { to: PATHS.RECURRING_ITEMS, label: "Recurring Items", tooltip: "Manage recurring payments", group: "Recurring" },
  { to: PATHS.MERCHANTS, label: "Merchants", tooltip: "Merchants you pay", group: "Reference" },
  { to: PATHS.CONTACTS, label: "Contacts", tooltip: "People you pay", group: "Reference" },
  { to: PATHS.BANK_ACCOUNTS, label: "Bank Accounts", tooltip: "Bank accounts you hold", group: "Reference" },
  { to: PATHS.BLOG, label: "Blog", tooltip: "Read our blogs", group: "General" },
  { to: PATHS.ABOUT_US, label: "About", tooltip: "About MoneyReload", group: "General" },
  { to: PATHS.PRIVACY_POLICY, label: "Privacy", tooltip: "Privacy policy", group: "General" },
  { to: PATHS.TERMS_AND_CONDITIONS, label: "Terms", tooltip: "Terms and conditions", group: "General" },
  { to: PATHS.LEGAL, label: "Legal", tooltip: "Legal and regulatory", group: "General" },
];

/**
 * Routes that require a session. Kept as data so the navbar and the guard can
 * agree on exactly which routes are private.
 */
export const PRIVATE_PATHS = PRIVATE_PAGES.map((page) => page.to);