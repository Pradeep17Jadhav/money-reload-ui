import type { ElementType } from "react";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import { catalogFor, type CalculatorCategory } from "./calculatorCatalog";

/** One destination in the calculators menus, search and hub. */
export type ToolLink = {
  to: string;
  label: string;
  description: string;
  icon: ElementType;
  /** The shelf it sits on. The hub link and authoring tools have none. */
  category?: CalculatorCategory;
  keywords?: string;
  popular?: boolean;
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
}: ToolContext): ToolLink[] => [
  {
    to: "/calculators",
    label: "Calculators",
    description: "Browse every calculator",
    icon: GridViewRoundedIcon,
  },
  ...catalogFor({ currency, isINR }).map<ToolLink>((entry) => ({
    to: entry.path,
    label: entry.label,
    description: entry.description,
    icon: entry.icon,
    category: entry.category,
    keywords: entry.keywords,
    popular: entry.popular,
  })),
  ...(isDevelopment
    ? [
        {
          to: "/addBlog",
          label: "Add Blog",
          description: "Write a new post",
          icon: EditNoteRoundedIcon,
        },
      ]
    : []),
];
