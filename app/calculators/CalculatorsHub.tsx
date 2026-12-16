"use client";

import { useMemo, useState } from "react";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CalculatorBannerItem from "@/components/CalculatorBannerItem/CalculatorBannerItem";
import { findCalculator } from "@/constants/calculatorCatalog";
import { CALCULATOR_CATEGORIES, CALCULATOR_CATEGORY_ORDER } from "./constants";

import styles from "./CalculatorsPage.module.css";

export type HubTile = {
  path: string;
  label: string;
  /** A config-supplied image; used only for tools the catalog has no icon for. */
  imgSrc?: string;
  description?: string;
};

const ALL = "All";

/** The searchable, filterable shelves of calculators on `/calculators`. */
const CalculatorsHub = ({ tiles }: { tiles: HubTile[] }) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);

  const categoryOf = (tile: HubTile) =>
    CALCULATOR_CATEGORIES[tile.path] ?? "More tools";

  const categories = useMemo(
    () =>
      CALCULATOR_CATEGORY_ORDER.filter((name) =>
        tiles.some((tile) => categoryOf(tile) === name),
      ),
    [tiles],
  );

  const shelves = useMemo(() => {
    const q = query.trim().toLowerCase();
    const visible = tiles.filter(
      (tile) =>
        (category === ALL || categoryOf(tile) === category) &&
        (!q ||
          `${tile.label} ${tile.description ?? ""} ${categoryOf(tile)}`
            .toLowerCase()
            .includes(q)),
    );
    return categories
      .map((name) => ({
        name,
        tiles: visible.filter((tile) => categoryOf(tile) === name),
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
              {shelf.tiles.map((tile) => {
                const entry = findCalculator(tile.path);
                const Icon = entry?.icon;
                return (
                  <CalculatorBannerItem
                    key={tile.path}
                    className={styles.calculatorBannerItem}
                    img={tile.imgSrc}
                    icon={Icon ? <Icon /> : undefined}
                    badge={entry?.isNew ? "New" : undefined}
                    label={tile.label}
                    desciption={tile.description}
                    path={tile.path}
                  />
                );
              })}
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
