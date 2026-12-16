import type { ElementType } from "react";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import HomeWorkRoundedIcon from "@mui/icons-material/HomeWorkRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import type { PrivatePage } from "./path";

/** One destination in the Tools menu (desktop) and the mobile menu. */
export type ToolLink = {
  to: string;
  label: string;
  description: string;
  icon: ElementType;
};

type ToolContext = {
  currency: string;
  isINR: boolean;
  isDevelopment?: boolean;
};

/**
 * The tools the app bar offers, resolved for the visitor's currency. The
 * account pages are deliberately not here: they live in the workspace shell.
 */
export const getToolLinks = ({
  currency,
  isINR,
  isDevelopment = false,
}: ToolContext): ToolLink[] => {
  const isUSD = currency === "USD";
  const tools: (ToolLink & { enabled: boolean })[] = [
    {
      to: "/calculators",
      label: "Calculators",
      description: "Browse every calculator",
      icon: GridViewRoundedIcon,
      enabled: true,
    },
    {
      to: "/income-tax-calculator",
      label: "Income Tax",
      description: "Old vs new regime",
      icon: ReceiptLongRoundedIcon,
      enabled: isINR,
    },
    {
      to: "/sip-calculator",
      label: "SIP",
      description: "Monthly investing with step-ups",
      icon: TrendingUpRoundedIcon,
      enabled: true,
    },
    {
      to: "/lumpsum-calculator",
      label: "Lumpsum",
      description: "One-time investment growth",
      icon: SavingsRoundedIcon,
      enabled: true,
    },
    {
      to: "/fd-calculator",
      label: "Fixed Deposit",
      description: "Maturity value and interest",
      icon: AccountBalanceRoundedIcon,
      enabled: true,
    },
    {
      to: "/rd-calculator",
      label: "Recurring Deposit",
      description: "Monthly deposit returns",
      icon: EventRepeatRoundedIcon,
      enabled: true,
    },
    {
      to: isUSD ? "/mortgage-calculator" : "/loan-emi-calculator",
      label: isUSD ? "Mortgage" : "Loan",
      description: "EMI, tenure or rate, with prepayments",
      icon: isUSD ? HomeWorkRoundedIcon : CalculateRoundedIcon,
      enabled: true,
    },
    {
      to: "/addBlog",
      label: "Add Blog",
      description: "Write a new post",
      icon: EditNoteRoundedIcon,
      enabled: isDevelopment,
    },
  ];

  return tools
    .filter((tool) => tool.enabled)
    .map(({ enabled: _enabled, ...tool }) => tool);
};

/** The tools as sidebar entries, in the "Tools" group after the workspace pages. */
export const toolNavPages = (tools: ToolLink[]): PrivatePage[] =>
  tools.map((tool) => ({
    to: tool.to,
    label:
      tool.to === "/calculators"
        ? "All calculators"
        : `${tool.label} calculator`,
    tooltip: tool.description,
    group: "Tools",
    icon: tool.icon,
  }));
