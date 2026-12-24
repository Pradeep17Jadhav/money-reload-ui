"use client";

import { PeriodNavigator } from "uireload";

import styles from "./MonthYearPicker.module.css";

type Props = {
  year: number;
  month: number; // 1-12
  onChange: (year: number, month: number) => void;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Reads the calendar date as it is written, so no time zone can move it into another month. */
const partsOf = (isoDate: string): [number, number] => {
  const [year, month] = isoDate.split("-").map(Number);
  return [year, month];
};

/** One month at a time, back and forth. */
const MonthYearPicker = ({ year, month, onChange }: Props) => (
  <PeriodNavigator
    className={styles.root}
    classNames={{
      previous: styles.btn,
      next: styles.btn,
      label: styles.label,
    }}
    formatPeriod={({ from }) => {
      const [shownYear, shownMonth] = partsOf(from);
      return `${MONTHS[shownMonth - 1]} ${shownYear}`;
    }}
    label="Month"
    onValueChange={(from) => onChange(...partsOf(from))}
    showToday={false}
    size="sm"
    unit="month"
    value={`${year}-${String(month).padStart(2, "0")}-01`}
  />
);

export default MonthYearPicker;
