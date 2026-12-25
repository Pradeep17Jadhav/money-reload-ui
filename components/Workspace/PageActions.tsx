"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import classnames from "classnames";
import { Menu, useMediaQuery } from "uireload";
import ArrowLeftIcon from "uireload/icons/ArrowLeft";
import MoreHorizIcon from "uireload/icons/MoreHoriz";
import { ActionButton } from "@/components/Elements";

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
      <ActionButton
        as={Link}
        aria-label={back.label}
        className={styles.action}
        href={back.href}
        startIcon={<ArrowLeftIcon />}
        variant="outline"
      >
        <span className={styles.backLabel}>{back.label}</span>
      </ActionButton>
      {buttons.map(({ id, label, icon, onSelect, disabled, danger }) => (
        <ActionButton
          key={id}
          className={classnames(styles.action, { [styles.danger]: danger })}
          disabled={disabled}
          onClick={onSelect}
          startIcon={icon}
          variant="outline"
        >
          {label}
        </ActionButton>
      ))}
      {rest.length > 0 && (
        <>
          <ActionButton
            ref={moreButton}
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            aria-label="More actions"
            className={classnames(styles.action, styles.more)}
            onClick={() => setIsMenuOpen((open) => !open)}
            startIcon={<MoreHorizIcon />}
            variant="outline"
          />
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
