"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import classnames from "classnames";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { AnalyticsEventType, trackEvent } from "@/helpers/analytics";

import styles from "./ToolsMenu.module.css";
import type { ToolsMenuProps } from "./ToolsMenu.types";

/**
 * The tools the navbar would otherwise list one by one, behind a single item.
 *
 * It opens on hover and on keyboard focus, closes on Escape and when focus
 * leaves it, and is rendered in place rather than in a portal so the pointer
 * can travel from the trigger into the panel and focus follows document order.
 */
const ToolsMenu = ({ items, activePath }: ToolsMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const toggle = useCallback(() => setIsOpen((current) => !current), []);

  const handleBlur = useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      const nextTarget = event.relatedTarget as Node | null;

      if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
        close();
      }
    },
    [close],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key !== "Escape") {
        return;
      }

      close();
      triggerRef.current?.focus();
    },
    [close],
  );

  const handleNavLinkClick = useCallback(() => {
    trackEvent(AnalyticsEventType.APPBAR_NAVIGATION);
    close();
  }, [close]);

  const hasActiveItem = items.some((item) => item.to === activePath);

  return (
    <div
      className={styles.tools}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={open}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        className={classnames(styles.trigger, {
          [styles.activeTrigger]: hasActiveItem,
        })}
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={toggle}
      >
        Tools
        <ExpandMoreIcon
          fontSize="small"
          className={classnames(styles.caret, {
            [styles.openCaret]: isOpen,
          })}
        />
      </button>

      {isOpen ? (
        <ul className={styles.panel}>
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.to === activePath;
            const descriptionId = item.description
              ? `tool-${item.to.replace(/\W+/g, "-")}-hint`
              : undefined;

            return (
              <li
                key={item.to}
                className={classnames(styles.panelItem, {
                  [styles.activePanelLink]: isActive,
                })}
              >
                {Icon ? (
                  <span className={styles.panelIcon} aria-hidden="true">
                    <Icon fontSize="small" />
                  </span>
                ) : null}
                <span className={styles.panelText}>
                  {/* The link holds only the label, so its accessible name stays the tool's name. */}
                  <Link
                    href={item.to}
                    onClick={handleNavLinkClick}
                    aria-current={isActive ? "page" : undefined}
                    aria-describedby={descriptionId}
                    className={styles.panelLink}
                  >
                    {item.label}
                  </Link>
                  {item.description ? (
                    <span id={descriptionId} className={styles.panelHint}>
                      {item.description}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
};

export default ToolsMenu;
