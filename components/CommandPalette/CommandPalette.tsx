"use client";

import {
  KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import Dialog from "@mui/material/Dialog";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import KeyboardReturnRoundedIcon from "@mui/icons-material/KeyboardReturnRounded";
import { useAuth } from "@/contexts/authContext";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import { buildCommandItems, filterCommandItems } from "./commands";
import type { CommandItem } from "./commands";

import styles from "./CommandPalette.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
};

/**
 * A keyboard-first launcher for every page: the signed-in workspace, every calculator and
 * the general pages. Type to filter, arrow keys to move, Enter to go.
 */
const CommandPalette = ({ open, onClose }: Props) => {
  const router = useRouter();
  const { status } = useAuth();
  const tools = useToolLinks();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const items = useMemo(
    () =>
      buildCommandItems({
        tools,
        isAuthenticated: status === "authenticated",
      }),
    [tools, status],
  );
  const results = useMemo(
    () => filterCommandItems(items, query),
    [items, query],
  );

  // Every open starts fresh.
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const go = useCallback(
    (item: CommandItem | undefined) => {
      if (!item) return;
      onClose();
      router.push(item.to);
    },
    [onClose, router],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, results.length - 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
      } else if (event.key === "Enter") {
        event.preventDefault();
        go(results[activeIndex]);
      }
    },
    [activeIndex, go, results],
  );

  let lastSection = "";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ className: styles.paper }}
      aria-label="Go to page"
    >
      <div className={styles.searchRow}>
        <SearchRoundedIcon className={styles.searchIcon} aria-hidden="true" />
        <input
          autoFocus
          className={styles.input}
          placeholder="Search pages and calculators…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={
            results.length ? `${listId}-${activeIndex}` : undefined
          }
          aria-label="Search pages and calculators"
        />
        <kbd className={styles.kbd}>Esc</kbd>
      </div>

      <ul className={styles.list} id={listId} role="listbox" ref={listRef}>
        {results.length === 0 && (
          <li className={styles.empty}>No page matches “{query}”.</li>
        )}
        {results.map((item, index) => {
          const showSection = item.section !== lastSection;
          lastSection = item.section;
          const Icon = item.icon;
          const active = index === activeIndex;

          return (
            <li key={`${item.section}-${item.to}`} role="presentation">
              {showSection && (
                <div className={styles.section} aria-hidden="true">
                  {item.section}
                </div>
              )}
              <div
                id={`${listId}-${index}`}
                role="option"
                aria-selected={active}
                data-index={index}
                className={styles.option}
                onMouseMove={() => setActiveIndex(index)}
                onClick={() => go(item)}
              >
                <span className={styles.optionIcon}>
                  <Icon fontSize="small" />
                </span>
                <span className={styles.optionText}>
                  <span className={styles.optionLabel}>{item.label}</span>
                  <span className={styles.optionHint}>{item.hint}</span>
                </span>
                {active && (
                  <KeyboardReturnRoundedIcon
                    className={styles.enter}
                    fontSize="small"
                    aria-hidden="true"
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className={styles.footer}>
        <span>
          <kbd className={styles.kbd}>↑</kbd> <kbd className={styles.kbd}>↓</kbd>{" "}
          to move
        </span>
        <span>
          <kbd className={styles.kbd}>Enter</kbd> to open
        </span>
        <span>
          <kbd className={styles.kbd}>Ctrl</kbd> <kbd className={styles.kbd}>K</kbd>{" "}
          anywhere
        </span>
      </div>
    </Dialog>
  );
};

export default CommandPalette;
