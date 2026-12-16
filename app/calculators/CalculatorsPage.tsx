import { getConfig } from "@/helpers/config";
import type { Config } from "@/types/ConfigTypes";
import { CALCULATORS } from "@/constants/calculatorCatalog";
import { CALCULATOR_HINTS } from "./constants";
import CalculatorsHub from "./CalculatorsHub";
import type { HubTile } from "./CalculatorsHub";

import styles from "./CalculatorsPage.module.css";

/**
 * Every calculator in the catalog, in catalog order, with the remote config's label,
 * image and description taking precedence where it has a tile for the same path. Config
 * tiles the catalog does not know are kept at the end.
 */
export const buildHubTiles = (
  configTiles: { path: string; label: string; imgSrc: string; description?: string }[],
): HubTile[] => {
  const byPath = new Map(configTiles.map((tile) => [tile.path, tile]));
  const fromCatalog = CALCULATORS.map<HubTile>((entry) => {
    const tile = byPath.get(entry.path);
    return {
      path: entry.path,
      label: tile?.label ?? entry.name,
      imgSrc: tile?.imgSrc,
      description: tile?.description ?? entry.description,
    };
  });
  const extras = configTiles
    .filter((tile) => !CALCULATORS.some((entry) => entry.path === tile.path))
    .map<HubTile>((tile) => ({
      path: tile.path,
      label: tile.label,
      imgSrc: tile.imgSrc,
      description: tile.description ?? CALCULATOR_HINTS[tile.path],
    }));
  return [...fromCatalog, ...extras];
};

const CalculatorsPage = async () => {
  const config: Config = await getConfig();
  const tiles = buildHubTiles(config.homePage?.calculatorTiles || []);

  return (
    <main className={styles.container}>
      <header className={styles.pageHeader}>
        <span className="mr-eyebrow">Calculators</span>
        <h1 className={styles.pageTitle}>Our Finance Calculators</h1>
        <p className={styles.pageSubtitle}>
          {tiles.length} calculators for investing, saving, retirement, loans and tax.
          Plan with live results, charts and year-by-year tables, no sign-up needed.
        </p>
      </header>

      <CalculatorsHub tiles={tiles} />
    </main>
  );
};

export default CalculatorsPage;
