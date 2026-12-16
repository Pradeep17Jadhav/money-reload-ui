import type { ElementType } from "react";
import {
  CALCULATOR_CATALOG,
  CALCULATOR_CATEGORIES,
} from "@/constants/calculatorCatalog";

/** A calculator tile as the remote config describes it (illustrated). */
export type ConfigTile = {
  path: string;
  label: string;
  imgSrc?: string;
  description?: string;
};

export type HubTile = {
  path: string;
  label: string;
  description?: string;
  imgSrc?: string;
  icon?: ElementType;
  category: string;
  keywords?: string;
  /** True for tools that only apply in India (shown with a small badge). */
  indiaOnly?: boolean;
};

export const MORE_TOOLS = "More tools";
export const HUB_CATEGORY_ORDER: string[] = [
  ...CALCULATOR_CATEGORIES,
  MORE_TOOLS,
];

/**
 * Every calculator for the hub: each catalog entry, with the remote config's illustration,
 * label and copy where it has them, followed by any configured tile the catalog does not
 * know (it lands under "More tools").
 */
export const buildHubTiles = (
  configTiles: ConfigTile[],
  hints: Record<string, string> = {},
): HubTile[] => {
  const configured = new Map(configTiles.map((tile) => [tile.path, tile]));
  const known = new Set(CALCULATOR_CATALOG.map((entry) => entry.path));

  const fromCatalog = CALCULATOR_CATALOG.map<HubTile>((entry) => {
    const tile = configured.get(entry.path);
    return {
      path: entry.path,
      label: tile?.label ?? entry.title,
      description: tile?.description ?? hints[entry.path] ?? entry.description,
      imgSrc: tile?.imgSrc,
      icon: entry.icon,
      category: entry.category,
      keywords: entry.keywords,
      indiaOnly: entry.region === "IN",
    };
  });

  const extras = configTiles
    .filter((tile) => !known.has(tile.path))
    .map<HubTile>((tile) => ({
      path: tile.path,
      label: tile.label,
      description: tile.description ?? hints[tile.path],
      imgSrc: tile.imgSrc,
      category: MORE_TOOLS,
    }));

  return [...fromCatalog, ...extras];
};
