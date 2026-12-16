import type { ElementType } from "react";
import { APP_NAV_PAGES, NAVIGATION_PAGES } from "@/constants/path";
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
      }))
    : []),
  ...tools.map<CommandItem>((tool) => ({
    to: tool.to,
    label: tool.title,
    hint: tool.description,
    section: "Calculators",
    icon: tool.icon,
    keywords: ["calculator tool", tool.label, tool.group, tool.keywords]
      .filter(Boolean)
      .join(" "),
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

const normalise = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Keeps the items whose words contain every typed word, best matches (label starts with
 * the query) first, and otherwise in their original order.
 */
export const filterCommandItems = (
  items: CommandItem[],
  query: string,
): CommandItem[] => {
  const q = normalise(query);
  if (!q) return items;
  const words = q.split(" ");

  return items
    .map((item, order) => {
      const haystack = normalise(
        `${item.label} ${item.hint} ${item.section} ${item.keywords ?? ""}`,
      );
      const matches = words.every((word) => haystack.includes(word));
      const label = normalise(item.label);
      const rank = label.startsWith(q) ? 0 : label.includes(q) ? 1 : 2;
      return { item, order, matches, rank };
    })
    .filter((entry) => entry.matches)
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map((entry) => entry.item);
};
