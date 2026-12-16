"use client";

import classnames from "classnames";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { useCommandPalette } from "./CommandPaletteProvider";

import styles from "./CommandPalette.module.css";

type Props = {
  className?: string;
  /** `field` is the wide search box; `icon` is a compact square button for small bars. */
  variant?: "field" | "icon";
  placeholder?: string;
};

/** The visible way into the command palette. */
const SearchTrigger = ({
  className,
  variant = "field",
  placeholder = "Search pages and calculators",
}: Props) => {
  const { open } = useCommandPalette();

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Search pages and calculators"
      aria-keyshortcuts="Control+K Meta+K"
      className={classnames(
        variant === "field" ? styles.trigger : styles.triggerIcon,
        className,
      )}
    >
      <SearchRoundedIcon fontSize="small" aria-hidden="true" />
      {variant === "field" && (
        <>
          <span className={styles.triggerText}>{placeholder}</span>
          <kbd className={styles.kbd}>Ctrl K</kbd>
        </>
      )}
    </button>
  );
};

export default SearchTrigger;
