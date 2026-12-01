"use client";

import React, { useMemo } from "react";

import styles from "./MonthYearPicker.module.css";

type Props = {
  year: number;
  month: number; // 1-12
  onChange: (year: number, month: number) => void;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const MonthYearPicker = ({ year, month, onChange }: Props) => {
  const label = useMemo(() => `${MONTHS[month - 1]} ${year}`, [year, month]);

  const shift = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    onChange(y, m);
  };

  return (
    <div className={styles.root}>
      <button className={styles.btn} type="button" onClick={() => shift(-1)} aria-label="Previous month">
        ‹
      </button>
      <span className={styles.label}>{label}</span>
      <button className={styles.btn} type="button" onClick={() => shift(1)} aria-label="Next month">
        ›
      </button>
    </div>
  );
};

export default MonthYearPicker;
