"use client";

import { useMemo, useState } from "react";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CalculatorBannerItem from "@/components/CalculatorBannerItem/CalculatorBannerItem";
import { buildHubTiles, HUB_CATEGORY_ORDER, type ConfigTile } from "./hubTiles";

import styles from "./CalculatorsPage.module.css";

const ALL = "All";

type Props = {
  /** The illustrated tiles from the remote config. */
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
        <div className={styles.controls}>
          <label className={styles.search}>
            <SearchRoundedIcon fontSize="small" aria-hidden="true" />
            <input
              type="search"
              placeholder="Find a calculator"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Find a calculator"
            />
          </label>
          <div className={styles.chips} role="group" aria-label="Category">
            {[ALL, ...categories].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                className={styles.chip}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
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
                  img={tile.imgSrc}
                  icon={tile.icon}
                  label={tile.label}
                  desciption={tile.description}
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
