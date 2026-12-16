import { CALCULATOR_CATEGORIES } from "@/constants/calculatorCatalog";
import type { ToolsMenuItem } from "./ToolsMenu.types";

export const HUB_PATH = "/calculators";

const normalise = (value: string) =>
  value.toLowerCase().replace(/\s+/g, " ").trim();

/** Items whose label, description, category or keywords contain every typed word. */
export const filterTools = (
  items: ToolsMenuItem[],
  query: string,
): ToolsMenuItem[] => {
  const words = normalise(query).split(" ").filter(Boolean);
  if (!words.length) return items;
  return items.filter((item) => {
    const haystack = normalise(
      `${item.label} ${item.description ?? ""} ${item.category ?? ""} ${item.keywords ?? ""}`,
    );
    return words.every((word) => haystack.includes(word));
  });
};

/**
 * The menu's columns: one per category in catalog order, then "More" for anything without
 * one. The hub itself is left out; the menu links to it separately.
 */
export const groupTools = (
  items: ToolsMenuItem[],
): { name: string; items: ToolsMenuItem[] }[] => {
  const tools = items.filter((item) => item.to !== HUB_PATH);
  const groups = CALCULATOR_CATEGORIES.map((name) => ({
    name: name as string,
    items: tools.filter((item) => item.category === name),
  }));
  const rest = tools.filter((item) => !item.category);
  if (rest.length) groups.push({ name: "More", items: rest });
  return groups.filter((group) => group.items.length > 0);
};
