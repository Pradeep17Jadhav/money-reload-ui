"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import classnames from "classnames";
import { Menu, useMediaQuery } from "uireload";
import ArrowLeftIcon from "uireload/icons/ArrowLeft";
import MoreHorizIcon from "uireload/icons/MoreHoriz";

import styles from "./PageActions.module.css";

export type PageAction = {
  id: string;
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  danger?: boolean;
  /** Stays a button on a phone. The others go into the "More" menu there. */
  primary?: boolean;
};

type Props = {
  back: { href: string; label: string };
  actions: PageAction[];
};

/**
 * The actions of a detail page. A wide screen shows them all in a row; a phone keeps the way
 * back and the main ones, and puts the rest behind "More".
 */
const PageActions = ({ back, actions }: Props) => {
  const isPhone = useMediaQuery("(max-width: 600px)");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const moreButton = useRef<HTMLButtonElement>(null);

  const buttons = isPhone
    ? actions.filter((action) => action.primary)
    : actions;
  const rest = isPhone ? actions.filter((action) => !action.primary) : [];

  return (
    <div className={styles.actions}>
      <Link href={back.href} className={styles.action} aria-label={back.label}>
        <ArrowLeftIcon size="1.25rem" />
        <span className={styles.backLabel}>{back.label}</span>
      </Link>
      {buttons.map(({ id, label, icon, onSelect, disabled, danger }) => (
        <button
          key={id}
          type="button"
          className={classnames(styles.action, { [styles.danger]: danger })}
          onClick={onSelect}
          disabled={disabled}
        >
          {icon} {label}
        </button>
      ))}
      {rest.length > 0 && (
        <>
          <button
            ref={moreButton}
            type="button"
            className={classnames(styles.action, styles.more)}
            aria-label="More actions"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <MoreHorizIcon size="1.25rem" />
          </button>
          <Menu
            align="end"
            anchor={moreButton}
            items={rest.map(
              ({ id, label, icon, onSelect, disabled, danger }) => ({
                id,
                label,
                icon,
                onSelect,
                disabled,
                tone: danger ? ("danger" as const) : undefined,
              }),
            )}
            label="More actions"
            open={isMenuOpen}
            onOpenChange={setIsMenuOpen}
          />
        </>
      )}
    </div>
  );
};

export default PageActions;
