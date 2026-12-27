import type { ElementType } from "react";
import PersonOutlinedIcon from "uireload/icons/PersonOutlined";
import { APP_NAV_PAGES, NAVIGATION_PAGES, PATHS } from "@/constants/path";
import type { ToolLink } from "@/constants/tools";

export type CommandItem = {
  to: string;
  label: string;
  hint: string;
  section: "Workspace" | "Calculators" | "MoneyReload";
  icon: ElementType;
  /** Extra words that should find this item. */
  keywords?: string;
};

/** Everything the palette can open, in display order. Workspace pages only with a session. */
export const buildCommandItems = ({
  tools,
  isAuthenticated,
}: {
  tools: ToolLink[];
  isAuthenticated: boolean;
}): CommandItem[] => [
  ...(isAuthenticated
    ? APP_NAV_PAGES.map<CommandItem>((page) => ({
        to: page.to,
        label: page.label,
        hint: page.tooltip,
        section: "Workspace",
        icon: page.icon,
        keywords: page.group,
      })).concat({
        to: PATHS.PROFILE,
        label: "Profile",
        hint: "Your account, alerts and appearance",
        section: "Workspace",
        icon: PersonOutlinedIcon,
        keywords: "account settings password telegram theme",
      })
    : []),
  ...tools.map<CommandItem>((tool) => ({
    to: tool.to,
    label: tool.to === "/calculators" ? "All calculators" : `${tool.label} calculator`,
    hint: tool.description,
    section: "Calculators",
    icon: tool.icon,
    keywords: "calculator tool",
  })),
  ...NAVIGATION_PAGES.filter((page) => page.group === "General").map<CommandItem>(
    (page) => ({
      to: page.to,
      label: page.label,
      hint: page.tooltip,
      section: "MoneyReload",
      icon: page.icon,
    }),
  ),
];
