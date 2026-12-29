"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import classnames from "classnames";
import ArrowRightIcon from "uireload/icons/ArrowRight";
import ChevronDownIcon from "uireload/icons/ChevronDown";
import SearchIcon from "uireload/icons/Search";
import { AnalyticsEventType, trackEvent } from "@/helpers/analytics";
import { readRecentCalculators } from "@/helpers/recentCalculators";
import { filterTools, groupTools, HUB_PATH } from "./groupTools";

import styles from "./ToolsMenu.module.css";
import type { ToolsMenuItem, ToolsMenuProps } from "./ToolsMenu.types";

const ToolRow = ({
  item,
  active,
  onNavigate,
}: {
  item: ToolsMenuItem;
  active: boolean;
  onNavigate: () => void;
}) => {
  const Icon = item.icon;
  return (
    <li
      className={classnames(styles.panelItem, {
        [styles.activePanelLink]: active,
      })}
    >
      {Icon ? (
        <span className={styles.panelIcon} aria-hidden="true">
          <Icon size="1.25rem" />
        </span>
      ) : null}
      <span className={styles.panelText}>
        {/* The link holds only the label, so its accessible name stays the tool's name. */}
        <Link
          href={item.to}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={styles.panelLink}
        >
          {item.label}
        </Link>
        {item.description ? (
          <span className={styles.panelHint}>{item.description}</span>
        ) : null}
      </span>
    </li>
  );
};

/**
 * Every calculator behind one navbar item, as a categorised mega menu with a filter box,
 * the visitor's recent and popular tools, and a link to the full calculators page.
 *
 * It opens when the trigger is clicked, and closes when the trigger is clicked again, when
 * a press lands outside it, on Escape (focus goes back to the trigger), and when focus moves
 * out of it with the keyboard. Hovering does nothing. It is rendered in place rather than
 * in a portal, so focus follows document order.
 */
const ToolsMenu = ({
  items,
  activePath,
  label = "Tools",
  align = "end",
  className,
}: ToolsMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery("");
  }, []);
  const toggle = useCallback(() => {
    if (isOpen) close();
    else setIsOpen(true);
  }, [isOpen, close]);

  useEffect(() => {
    if (isOpen) setRecent(readRecentCalculators());
  }, [isOpen]);

  /* Only while open: a press outside, or Escape anywhere, closes the menu. */
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      close();
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, close]);

  /* Focus that moves to a place outside the menu closes it. A focus that goes nowhere (a click
     on the panel's own padding) does not, so the menu stays open for the pointer. */
  const handleBlur = useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      const nextTarget = event.relatedTarget as Node | null;
      if (nextTarget && !event.currentTarget.contains(nextTarget)) {
        close();
      }
    },
    [close],
  );

  const handleNavigate = useCallback(() => {
    trackEvent(AnalyticsEventType.APPBAR_NAVIGATION);
    close();
  }, [close]);

  const matches = useMemo(() => filterTools(items, query), [items, query]);
  const groups = useMemo(() => groupTools(matches), [matches]);
  const shortcuts = useMemo(() => {
    const byPath = new Map(items.map((item) => [item.to, item]));
    const recentItems = recent
      .map((path) => byPath.get(path))
      .filter((item): item is ToolsMenuItem => !!item);
    return recentItems.length
      ? { title: "Recent", items: recentItems }
      : { title: "Popular", items: items.filter((item) => item.popular) };
  }, [items, recent]);

  const hasActiveItem = items.some((item) => item.to === activePath);
  const toolCount = items.filter(
    (item) => item.to !== HUB_PATH && item.category,
  ).length;

  return (
    <div
      ref={rootRef}
      className={classnames(styles.tools, className, {
        [styles.inBar]: align === "bar",
      })}
      onBlur={handleBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className={classnames(styles.trigger, {
          [styles.activeTrigger]: hasActiveItem,
        })}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={toggle}
      >
        {label}
        <ChevronDownIcon size="1.25rem"
          className={classnames(styles.caret, { [styles.openCaret]: isOpen })}
        />
      </button>

      {isOpen ? (
        <div
          id={panelId}
          className={classnames(styles.panel, {
            [styles.barPanel]: align === "bar",
          })}
        >
          <div className={styles.panelTop}>
            <label className={styles.filter}>
              <SearchIcon size="1.25rem" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Filter ${toolCount} calculators`}
                aria-label="Filter calculators"
              />
            </label>
            <Link
              href={HUB_PATH}
              onClick={handleNavigate}
              className={styles.hubLink}
            >
              All calculators
              <ArrowRightIcon size="1.25rem" aria-hidden="true" />
            </Link>
          </div>

          {!query && shortcuts.items.length > 0 && (
            <div className={styles.shortcuts}>
              <span className={styles.shortcutsTitle}>{shortcuts.title}</span>
              {shortcuts.items.map((item) => (
                <Link
                  key={item.to}
                  href={item.to}
                  onClick={handleNavigate}
                  className={styles.shortcut}
                  aria-label={`${item.label} (${shortcuts.title.toLowerCase()})`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}

          {groups.length ? (
            <div className={styles.columns}>
              {groups.map((group) => (
                <section key={group.name} className={styles.column}>
                  <h3 className={styles.columnTitle}>{group.name}</h3>
                  <ul className={styles.list}>
                    {group.items.map((item) => (
                      <ToolRow
                        key={item.to}
                        item={item}
                        active={item.to === activePath}
                        onNavigate={handleNavigate}
                      />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>No calculator matches “{query}”.</p>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default ToolsMenu;
