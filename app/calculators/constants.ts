import {
  CALCULATORS,
  CALCULATOR_CATEGORY_ORDER as CATALOG_ORDER,
} from "@/constants/calculatorCatalog";

/**
 * Fallback copy for the calculator tiles, from the catalog.
 *
 * The remote config may supply its own label and `description` for a tile; these fill the
 * gap for every calculator the catalog knows.
 */
export const CALCULATOR_HINTS: Record<string, string> = Object.fromEntries(
  CALCULATORS.map((entry) => [entry.path, entry.description]),
);

/** Which shelf each calculator sits on in the hub. Unknown paths land under "More tools". */
export const CALCULATOR_CATEGORIES: Record<string, string> = Object.fromEntries(
  CALCULATORS.map((entry) => [entry.path, entry.category]),
);

export const CALCULATOR_CATEGORY_ORDER: string[] = [...CATALOG_ORDER, "More tools"];
