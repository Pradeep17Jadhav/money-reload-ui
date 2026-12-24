"use client";

import { useState } from "react";
import classnames from "classnames";
import { DateField as UirDateField } from "uireload";
import type { DateFieldProps } from "uireload";

import styles from "./DateField.module.css";

type Props = Omit<
  DateFieldProps,
  "invalid" | "onChange" | "onInvalidChange" | "onValueChange" | "value"
> & {
  error?: boolean;
  /** `YYYY-MM-DD`, or empty. */
  value: string;
  /**
   * Gets the new date, or an empty string once the field is cleared. Text that is no date comes
   * through as it was typed, so a form can refuse it instead of saving the date before it.
   */
  onValueChange: (value: string) => void;
  "data-testid"?: string;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A day, typed ("04/03/2026", day first) or picked from a calendar. */
const DateField = ({
  className,
  error = false,
  onValueChange,
  value,
  ...props
}: Props) => {
  // While the text is no date, the control keeps the last real one, and with it the text itself.
  const isDate = value === "" || DATE.test(value);
  const [lastDate, setLastDate] = useState(isDate ? value : "");
  if (isDate && value !== lastDate) setLastDate(value);
  const date = isDate ? value : lastDate;

  return (
    <UirDateField
      {...props}
      className={classnames(styles.root, className)}
      classNames={{ helper: styles.helper }}
      invalid={error}
      onInvalidChange={(invalid, text) => onValueChange(invalid ? text : date)}
      onValueChange={(next) => onValueChange(next ?? "")}
      value={date}
    />
  );
};

export default DateField;
