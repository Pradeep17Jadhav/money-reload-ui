import type { ElementType } from "react";
import ArticleOutlinedIcon from "uireload/icons/ArticleOutlined";
import BankOutlinedIcon from "uireload/icons/BankOutlined";
import CalendarMonthOutlinedIcon from "uireload/icons/CalendarMonthOutlined";
import CandlestickChartOutlinedIcon from "uireload/icons/CandlestickChartOutlined";
import CreditCardOutlinedIcon from "uireload/icons/CreditCardOutlined";
import DashboardOutlinedIcon from "uireload/icons/DashboardOutlined";
import DonutChartIcon from "uireload/icons/DonutChart";
import FileTextOutlinedIcon from "uireload/icons/FileTextOutlined";
import FlagOutlinedIcon from "uireload/icons/FlagOutlined";
import CoinOutlinedIcon from "uireload/icons/CoinOutlined";
import GavelOutlinedIcon from "uireload/icons/GavelOutlined";
import HandCoinOutlinedIcon from "uireload/icons/HandCoinOutlined";
import InfoOutlinedIcon from "uireload/icons/InfoOutlined";
import InsightsOutlinedIcon from "uireload/icons/InsightsOutlined";
import CoinsOutlinedIcon from "uireload/icons/CoinsOutlined";
import PiggyBankOutlinedIcon from "uireload/icons/PiggyBankOutlined";
import ReceiptLongOutlinedIcon from "uireload/icons/ReceiptLongOutlined";
import RepeatIcon from "uireload/icons/Repeat";
import ShieldOutlinedIcon from "uireload/icons/ShieldOutlined";
import StorefrontOutlinedIcon from "uireload/icons/StorefrontOutlined";
import SubscriptionsOutlinedIcon from "uireload/icons/SubscriptionsOutlined";
import SwapHorizIcon from "uireload/icons/SwapHoriz";
import SyncIcon from "uireload/icons/Sync";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import GaugeOutlinedIcon from "uireload/icons/GaugeOutlined";
import ScalesOutlinedIcon from "uireload/icons/ScalesOutlined";
import UmbrellaOutlinedIcon from "uireload/icons/UmbrellaOutlined";
import UsersOutlinedIcon from "uireload/icons/UsersOutlined";
import WalletOutlinedIcon from "uireload/icons/WalletOutlined";

export const BLOG_PATH = "/blog";
export const ABOUT_US_PATH = "/about-us";
export const PRIVACY_POLICY_PATH = "/privacy-policy";
export const TERMS_AND_CONDITIONS_PATH = "/terms-and-conditions";
export const LEGAL_PATH = "/legal-and-regulatory";
export const COOKIE_POLICY_PATH = "/cookie-policy";
export const COPYRIGHT_PATH = "/copyright";
export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";
export const FORGOT_PASSWORD_PATH = "/forgot-password";

// Its name and description are what search engines show, see `docs/seo.md`.
export enum PATHS {
  HOME_PAGE = "/",
  BLOG = "/blog",
  ABOUT_US = "/about-us",
  PRIVACY_POLICY = "/privacy-policy",
  TERMS_AND_CONDITIONS = "/terms-and-conditions",
  LEGAL = "/legal-and-regulatory",
  COOKIE_POLICY = "/cookie-policy",
  COPYRIGHT = "/copyright",
  LOGIN = "/login",
  REGISTER = "/register",
  FORGOT_PASSWORD = "/forgot-password",
  OVERVIEW = "/overview",
  PROFILE = "/profile",
  TASKS = "/tasks",
  LOANS = "/loans",
  INCOME = "/income",
  SALARY = "/salary",
  BUDGETS = "/budgets",
  NET_WORTH = "/net-worth",
  EXPENSES = "/expenses",
  INVESTMENTS = "/investments",
  GOALS = "/goals",
  RECURRING_ITEMS = "/recurringItems",
  SUBSCRIPTIONS = "/subscriptions",
  MERCHANTS = "/merchants",
  CONTACTS = "/contacts",
  BANK_ACCOUNTS = "/bankAccounts",
  TRANSACTIONS = "/transactions",
  FD = "/fd",
  RD = "/rd",
  STOCKS = "/stocks",
  STOCKS_NEW = "/stocks/new",
  MUTUAL_FUNDS = "/mutual-funds",
  MUTUAL_FUNDS_NEW = "/mutual-funds/new",
  PORTFOLIO = "/portfolio",
  PROVIDENT_FUND = "/provident-fund",
  GOLD = "/gold",
  CREDIT_CARDS = "/creditCards",
  DEBIT_CARDS = "/debitCards",
}

export type PrivatePageGroup =
  | "Overview"
  | "Money"
  | "Cards"
  | "Recurring"
  | "Investments"
  | "Reference"
  | "Tools"
  | "General";

export type PrivatePage = {
  to: string;
  label: string;
  tooltip: string;
  group: PrivatePageGroup;
  icon: ElementType;
};

/**
 * The routes that require a session, with the copy both navigation surfaces share.
 */
export const PRIVATE_PAGES: PrivatePage[] = [
  {
    to: PATHS.LOANS,
    label: "Loans",
    tooltip: "Loans you are tracking",
    group: "Money",
    icon: WalletOutlinedIcon,
  },
  {
    to: PATHS.INCOME,
    label: "Income",
    tooltip: "Income you have recorded",
    group: "Money",
    icon: TrendingUpIcon,
  },
  {
    to: PATHS.EXPENSES,
    label: "Expenses",
    tooltip: "Expenses you have recorded",
    group: "Money",
    icon: ReceiptLongOutlinedIcon,
  },
  {
    to: PATHS.INVESTMENTS,
    label: "Investments",
    tooltip: "Savings and investments you hold",
    group: "Investments",
    icon: CoinsOutlinedIcon,
  },
  {
    to: PATHS.GOALS,
    label: "Goals",
    tooltip: "Goals you are saving towards",
    group: "Money",
    icon: FlagOutlinedIcon,
  },
];

/**
 * The extended navigation set used by the new left-side drawer on desktop and the mobile tab bar.
 */
export const NAVIGATION_PAGES: PrivatePage[] = [
  ...PRIVATE_PAGES,
  {
    to: PATHS.SALARY,
    label: "Salary",
    tooltip: "Salary by financial year, with changes and bonuses",
    group: "Money",
    icon: HandCoinOutlinedIcon,
  },
  {
    to: PATHS.BUDGETS,
    label: "Budgets",
    tooltip: "Monthly limits, and how much of each is left",
    group: "Money",
    icon: GaugeOutlinedIcon,
  },
  {
    to: PATHS.NET_WORTH,
    label: "Net Worth",
    tooltip: "What you own less what you owe, month by month",
    group: "Money",
    icon: ScalesOutlinedIcon,
  },
  {
    to: PATHS.FD,
    label: "Fixed Deposits",
    tooltip: "Fixed deposits you hold",
    group: "Investments",
    icon: PiggyBankOutlinedIcon,
  },
  {
    to: PATHS.RD,
    label: "Recurring Deposits",
    tooltip: "Recurring deposits you hold",
    group: "Investments",
    icon: SyncIcon,
  },
  {
    to: PATHS.STOCKS,
    label: "Stocks",
    tooltip: "Shares you hold, at live prices",
    group: "Investments",
    icon: CandlestickChartOutlinedIcon,
  },
  {
    to: PATHS.MUTUAL_FUNDS,
    label: "Mutual Funds",
    tooltip: "Mutual funds and SIPs, at the latest NAV",
    group: "Investments",
    icon: DonutChartIcon,
  },
  {
    to: PATHS.PORTFOLIO,
    label: "Portfolio",
    tooltip: "Allocation, growth and capital gains across stocks and funds",
    group: "Investments",
    icon: InsightsOutlinedIcon,
  },
  {
    to: PATHS.PROVIDENT_FUND,
    label: "Provident Fund",
    tooltip: "PF balance built from your salary, with interest",
    group: "Investments",
    icon: UmbrellaOutlinedIcon,
  },
  {
    to: PATHS.GOLD,
    label: "Gold",
    tooltip: "Coins, ornaments and digital gold, at today's rate",
    group: "Investments",
    icon: CoinOutlinedIcon,
  },
  {
    to: PATHS.CREDIT_CARDS,
    label: "Credit Cards",
    tooltip: "Credit cards and their bills",
    group: "Cards",
    icon: CreditCardOutlinedIcon,
  },
  {
    to: PATHS.DEBIT_CARDS,
    label: "Debit Cards",
    tooltip: "Debit cards you hold",
    group: "Cards",
    icon: CreditCardOutlinedIcon,
  },
  {
    to: PATHS.TRANSACTIONS,
    label: "Transactions",
    tooltip: "All transactions by date",
    group: "Money",
    icon: SwapHorizIcon,
  },
  {
    to: PATHS.TASKS,
    label: "Tasks",
    tooltip: "Bills, card dates, events and tasks on one calendar",
    group: "Recurring",
    icon: CalendarMonthOutlinedIcon,
  },
  {
    to: PATHS.RECURRING_ITEMS,
    label: "Recurring Items",
    tooltip: "Manage recurring payments",
    group: "Recurring",
    icon: RepeatIcon,
  },
  {
    to: PATHS.SUBSCRIPTIONS,
    label: "Subscriptions",
    tooltip: "Manage subscriptions",
    group: "Recurring",
    icon: SubscriptionsOutlinedIcon,
  },
  {
    to: PATHS.MERCHANTS,
    label: "Merchants",
    tooltip: "Merchants you pay",
    group: "Reference",
    icon: StorefrontOutlinedIcon,
  },
  {
    to: PATHS.CONTACTS,
    label: "Contacts",
    tooltip: "People you pay",
    group: "Reference",
    icon: UsersOutlinedIcon,
  },
  {
    to: PATHS.BANK_ACCOUNTS,
    label: "Bank Accounts",
    tooltip: "Bank accounts you hold",
    group: "Reference",
    icon: BankOutlinedIcon,
  },
  {
    to: PATHS.BLOG,
    label: "Blog",
    tooltip: "Read our blogs",
    group: "General",
    icon: ArticleOutlinedIcon,
  },
  {
    to: PATHS.ABOUT_US,
    label: "About",
    tooltip: "About MoneyReload",
    group: "General",
    icon: InfoOutlinedIcon,
  },
  {
    to: PATHS.PRIVACY_POLICY,
    label: "Privacy",
    tooltip: "Privacy policy",
    group: "General",
    icon: ShieldOutlinedIcon,
  },
  {
    to: PATHS.TERMS_AND_CONDITIONS,
    label: "Terms",
    tooltip: "Terms and conditions",
    group: "General",
    icon: FileTextOutlinedIcon,
  },
  {
    to: PATHS.LEGAL,
    label: "Legal",
    tooltip: "Legal and disclaimer",
    group: "General",
    icon: GavelOutlinedIcon,
  },
  {
    to: PATHS.COOKIE_POLICY,
    label: "Cookies",
    tooltip: "Cookies and browser storage",
    group: "General",
    icon: ShieldOutlinedIcon,
  },
  {
    to: PATHS.COPYRIGHT,
    label: "Copyright",
    tooltip: "Copyright and removal requests",
    group: "General",
    icon: FileTextOutlinedIcon,
  },
];

export const PRIVATE_PATHS = PRIVATE_PAGES.map((page) => page.to);

export const OVERVIEW_PAGE: PrivatePage = {
  to: PATHS.OVERVIEW,
  label: "Overview",
  tooltip: "Your money at a glance",
  group: "Overview",
  icon: DashboardOutlinedIcon,
};

/** Order the groups appear in, in the side drawer and the mobile "More" sheet. */
export const APP_NAV_GROUP_ORDER: PrivatePageGroup[] = [
  "Overview",
  "Money",
  "Investments",
  "Cards",
  "Recurring",
  "Reference",
  "Tools",
];

/**
 * Everything the signed-in app shell links to. The general pages (blog, legal…)
 * stay in the footer: they are not part of the user's workspace.
 */
export const APP_NAV_PAGES: PrivatePage[] = [
  OVERVIEW_PAGE,
  ...NAVIGATION_PAGES.filter((page) => page.group !== "General"),
];

export type NavGroup = { group: PrivatePageGroup; pages: PrivatePage[] };

export const groupNavPages = (pages: PrivatePage[]): NavGroup[] =>
  APP_NAV_GROUP_ORDER.map((group) => ({
    group,
    pages: pages.filter((page) => page.group === group),
  })).filter((entry) => entry.pages.length > 0);

/** True when `pathname` is `to` or one of its sub-routes. */
export const isActivePath = (pathname: string | null | undefined, to: string) =>
  !!pathname && (pathname === to || pathname.startsWith(`${to}/`));

/** Routes that belong to the workspace but have no entry of their own in the menus. */
const EXTRA_APP_ROUTES = ["/cards", PATHS.PROFILE];

/**
 * Whether a route is part of the signed-in workspace, i.e. the only place the
 * side drawer and the mobile tab bar should appear.
 */
export const isAppRoute = (pathname: string | null | undefined) =>
  [...APP_NAV_PAGES.map((page) => page.to), ...EXTRA_APP_ROUTES].some((to) =>
    isActivePath(pathname, to),
  );

/** Routes that never get the signed-in frame, even with a session: the auth screens. */
const FRAMELESS_ROUTES = [LOGIN_PATH, REGISTER_PATH, FORGOT_PASSWORD_PATH];

/** Public pages people browse from, where the footer doubles as a site map. */
const FULL_FOOTER_ROUTES: string[] = [
  PATHS.HOME_PAGE,
  "/calculators",
  PATHS.BLOG,
  PATHS.ABOUT_US,
];

export type FooterVariant = "full" | "compact";

/**
 * The footer a signed-out visitor gets: the site map on the pages above, one line on every page
 * with a job of its own (a calculator, an article, a policy). None on the sign-in screens, whose
 * card has the legal links already, and none on a workspace route, which only shows a progress
 * message until the session is known.
 */
export const getFooterVariant = (
  pathname: string | null | undefined,
): FooterVariant | null => {
  if (isAppRoute(pathname) || !showsAppFrame(pathname)) return null;
  return FULL_FOOTER_ROUTES.includes(pathname ?? "") ? "full" : "compact";
};

/**
 * Whether a signed-in visitor sees the app frame (sidebar, top bar, tab bar) on a route.
 *
 * v2 round 2: the workspace is reachable from everywhere once signed in — calculators, the
 * blog and the landing page included — so only the sign-in screens are left frameless.
 */
export const showsAppFrame = (pathname: string | null | undefined) =>
  !FRAMELESS_ROUTES.some((to) => isActivePath(pathname, to));
