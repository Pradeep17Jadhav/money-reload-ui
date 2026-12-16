"use client";

import React, { useId } from "react";
import classnames from "classnames";
import { motion } from "framer-motion";

import styles from "./SegmentedTabs.module.css";

type Option = { value: string; label: string; count?: number; hint?: string };

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  /** Stretches the control, splitting the width evenly between options. */
  fullWidth?: boolean;
  /** Where the control sits in its row. */
  align?: "start" | "center";
  ariaLabel?: string;
};

/**
 * A pill switch between a few views or modes, with an indicator that slides between them.
 *
 * Each instance gets its own animation id, so two controls on one page never animate
 * into each other (v1 shared one global id).
 */
const SegmentedTabs = ({
  options,
  value,
  onChange,
  className,
  fullWidth = false,
  align = "center",
  ariaLabel,
}: Props) => {
  const layoutId = useId();

  return (
    <div
      className={classnames(styles.wrapper, className, {
        [styles.alignStart]: align === "start",
      })}
    >
      <div
        className={classnames(styles.root, { [styles.fullWidth]: fullWidth })}
        role="tablist"
        aria-label={ariaLabel}
      >
        {options.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              role="tab"
              aria-selected={isActive}
              title={option.hint}
              className={classnames(styles.tab, { [styles.active]: isActive })}
              onClick={() => onChange(option.value)}
              type="button"
            >
              {isActive && (
                <motion.span
                  layoutId={`segmented-indicator-${layoutId}`}
                  className={styles.indicator}
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className={styles.label}>{option.label}</span>
              {typeof option.count === "number" && (
                <span className={styles.count}>{option.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SegmentedTabs;
