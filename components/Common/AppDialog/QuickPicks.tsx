"use client";

import type { ReactNode } from "react";
import { ToggleButton } from "uireload";

import styles from "./DialogForm.module.css";

type Props = {
  /** Names the row for a screen reader. */
  label: string;
  options: { key: string; label: string; icon?: ReactNode }[];
  /** The key of the one that is chosen. */
  value: string | null;
  onPick: (key: string) => void;
  disabled?: boolean;
};

/** The usual choices of a form, one tap each, in a line that scrolls sideways. */
const QuickPicks = ({ label, options, value, onPick, disabled }: Props) => (
  <div className={styles.picks} role="group" aria-label={label}>
    {options.map((option) => (
      <ToggleButton
        key={option.key}
        onClick={() => onPick(option.key)}
        pressed={option.key === value}
        disabled={disabled}
        shape="pill"
        size="sm"
        startIcon={option.icon}
        variant="outline"
      >
        {option.label}
      </ToggleButton>
    ))}
  </div>
);

export default QuickPicks;
