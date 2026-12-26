"use client";

import { Alert, MetricPanel, useMediaQuery } from "uireload";

import styles from "./SummaryTiles.module.css";

export type SummaryTile = {
  label: string;
  value: string;
  /** Secondary line, such as a record count. */
  subValue?: string;
  /** Left out on a phone, where the row has room for fewer totals. */
  hideOnPhone?: boolean;
  /** On a phone, replaces `subValue`: a short line that carries a combined total. */
  phoneCaption?: string;
};

type Props = {
  tiles: SummaryTile[];
  isLoading: boolean;
  error: string | null;
};

/**
 * Totals from a `/summary` endpoint. Rendered as soon as the data lands, and
 * left empty rather than showing zero while loading, so a tile is never briefly
 * a lie.
 */
const SummaryTiles = ({ tiles, isLoading, error }: Props) => {
  const isPhone = useMediaQuery("(max-width: 600px)");

  if (error) {
    return (
      <Alert
        className={styles.error}
        data-testid="summary-error"
        role="alert"
        tone="danger"
      >
        {error}
      </Alert>
    );
  }

  if (isLoading) {
    return null;
  }

  const shown = isPhone ? tiles.filter((tile) => !tile.hideOnPhone) : tiles;

  if (shown.length === 0) {
    return null;
  }

  return (
    <div className={styles.grid} data-testid="summary-tiles">
      {shown.map((tile) => (
        <MetricPanel
          caption={(isPhone && tile.phoneCaption) || tile.subValue || undefined}
          className={styles.tile}
          data-testid={`summary-tile-${tile.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
          key={tile.label}
          label={tile.label}
          labelAs="span"
          size="sm"
          value={tile.value}
        />
      ))}
    </div>
  );
};

export default SummaryTiles;
