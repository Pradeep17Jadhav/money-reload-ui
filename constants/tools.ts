import type { ElementType } from "react";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import type { PrivatePage } from "./path";
import {
  CALCULATORS_HUB_PATH,
  calculatorsFor,
} from "./calculatorCatalog";
import type { CalculatorCategory } from "./calculatorCatalog";

/** One destination in the Tools menu, the launcher, the palette and the mobile menu. */
export type ToolLink = {
  to: string;
  /** Short label for dense menus. */
  label: string;
  /** Full name, e.g. "SIP calculator". */
  title: string;
  description: string;
  icon: ElementType;
  /** The calculator's shelf; absent for the hub and non-calculator tools. */
  group?: CalculatorCategory;
  keywords?: string;
  isNew?: boolean;
};

type ToolContext = {
  currency: string;
  isINR: boolean;
  isDevelopment?: boolean;
};

/**
 * The tools on offer, resolved for the visitor's currency: the calculators hub first, then
 * every calculator from the catalog. The account pages are deliberately not here: they live
 * in the workspace shell.
 */
export const getToolLinks = ({
  isINR,
  isDevelopment = false,
}: ToolContext): ToolLink[] => [
  {
    to: CALCULATORS_HUB_PATH,
    label: "Calculators",
    title: "All calculators",
    description: "Browse every calculator",
    icon: GridViewRoundedIcon,
  },
  ...calculatorsFor(isINR).map<ToolLink>((entry) => ({
    to: entry.path,
    label: entry.shortName,
    title: entry.name,
    description: entry.description,
    icon: entry.icon,
    group: entry.category,
    keywords: entry.keywords,
    isNew: entry.isNew,
  })),
  ...(isDevelopment
    ? [
        {
          to: "/addBlog",
          label: "Add Blog",
          title: "Add blog",
          description: "Write a new post",
          icon: EditNoteRoundedIcon,
        },
      ]
    : []),
];

/** Only the actual calculators, without the hub or authoring tools. */
export const onlyCalculators = (tools: ToolLink[]) =>
  tools.filter((tool) => Boolean(tool.group));

/**
 * The sidebar's "Tools" group. With twenty-odd calculators a list would bury the workspace
 * pages, so the sidebar carries a single entry to the hub; individual calculators are one
 * keystroke away in the topbar's calculator launcher and the command palette.
 */
export const toolNavPages = (tools: ToolLink[]): PrivatePage[] =>
  tools
    .filter((tool) => tool.to === CALCULATORS_HUB_PATH)
    .map((tool) => ({
      to: tool.to,
      label: "Calculators",
      tooltip: tool.description,
      group: "Tools",
      icon: tool.icon,
    }));
