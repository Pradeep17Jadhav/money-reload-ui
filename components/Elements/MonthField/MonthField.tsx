"use client";

import classnames from "classnames";
import { MonthPicker } from "uireload";
import type { MonthPickerProps } from "uireload";

import styles from "./MonthField.module.css";

/** A month, typed ("March 2026") or picked. Its value is `YYYY-MM`. */
const MonthField = ({ className, ...props }: MonthPickerProps) => (
  <MonthPicker {...props} className={classnames(styles.root, className)} />
);

export default MonthField;
