"use client";

import React from "react";
import classnames from "classnames";
import { motion } from "framer-motion";

import styles from "./SegmentedTabs.module.css";

type Option = { value: string; label: string; count?: number };

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

const SegmentedTabs = ({ options, value, onChange, className }: Props) => (
  <div className={className} role="tablist" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
    <div className={styles.root}>
      {options.map((option) => (
        <button
          key={option.value}
          role="tab"
          aria-selected={value === option.value}
          className={classnames(styles.tab, { [styles.active]: value === option.value })}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {value === option.value && (
            <motion.span
              layoutId="segmented-indicator"
              className={styles.indicator}
              transition={{ duration: 0.2 }}
            />
          )}
          {option.label}
          {typeof option.count === "number" && (
            <span style={{ marginLeft: 6, fontSize: "0.75rem", opacity: 0.7 }}>{option.count}</span>
          )}
        </button>
      ))}
    </div>
  </div>
);

export default SegmentedTabs;
