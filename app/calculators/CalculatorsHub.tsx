"use client";

import { useMemo, useState } from "react";
import { FilterBar } from "uireload";
import CalculatorBannerItem from "@/components/CalculatorBannerItem/CalculatorBannerItem";
import { buildHubTiles, HUB_CATEGORY_ORDER, type ConfigTile } from "./hubTiles";

import styles from "./CalculatorsPage.module.css";

const ALL = "All";

type Props = {
  /** The tiles from the remote config, for their label and copy. */
  configTiles: ConfigTile[];
  /** Fallback copy for configured tiles that have none. */
  hints?: Record<string, string>;
};

/**
 * The searchable, filterable shelves of calculators on `/calculators`. Built here, on the
 * client, because the catalog's icons are components and cannot cross from the server page.
 */
const CalculatorsHub = ({ configTiles, hints }: Props) => {
  const tiles = useMemo(
    () => buildHubTiles(configTiles, hints),
    [configTiles, hints],
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);

  const categories = useMemo(
    () =>
      HUB_CATEGORY_ORDER.filter((name) =>
        tiles.some((tile) => tile.category === name),
      ),
    [tiles],
  );

  const shelves = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = tiles.filter(
      (tile) =>
        (category === ALL || tile.category === category) &&
        words.every((word) =>
          `${tile.label} ${tile.description ?? ""} ${tile.category} ${tile.keywords ?? ""}`
            .toLowerCase()
            .includes(word),
        ),
    );
    return categories
      .map((name) => ({
        name,
        tiles: visible.filter((tile) => tile.category === name),
      }))
      .filter((shelf) => shelf.tiles.length > 0);
  }, [tiles, categories, category, query]);

  return (
    <>
      {tiles.length > 0 && (
        <FilterBar
          className={styles.controls}
          classNames={{
            option: styles.chip,
            options: styles.chips,
            search: styles.search,
          }}
          onSearchChange={setQuery}
          onValueChange={setCategory}
          options={[ALL, ...categories].map((name) => ({
            value: name,
            label: name,
          }))}
          optionsLabel="Category"
          searchLabel="Find a calculator"
          searchPlaceholder="Find a calculator"
          searchValue={query}
          value={category}
        />
      )}

      <div className={styles.shelves}>
        {shelves.map((shelf) => (
          <section key={shelf.name} className={styles.shelf}>
            <h2 className={styles.shelfTitle}>{shelf.name}</h2>
            <div className={styles.grid}>
              {shelf.tiles.map((tile) => (
                <CalculatorBannerItem
                  key={tile.path}
                  className={styles.calculatorBannerItem}
                  icon={tile.icon}
                  label={tile.label}
                  description={tile.description}
                  path={tile.path}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {tiles.length > 0 && shelves.length === 0 && (
        <p className={styles.noMatch}>No calculator matches “{query}”.</p>
      )}
    </>
  );
};

export default CalculatorsHub;
