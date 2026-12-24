"use client";

import classnames from "classnames";
import { Select } from "uireload";
import type { SelectProps } from "uireload";

import styles from "./SelectField.module.css";

type OwnProps = {
  error?: boolean;
  size?: "small" | "medium";
  "data-testid"?: string;
  /** Holds the message row open while there is nothing to say, so a form never shifts. */
  reserveHelperSpace?: boolean;
};

/* `Omit` on a union keeps only the shared keys, so it is applied to each member instead. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

type Props = DistributiveOmit<
  SelectProps,
  "invalid" | "onChange" | "size" | "variant"
> &
  OwnProps;

/**
 * The one dropdown, drawn like `TextField` so the two line up in a form.
 *
 * `className` styles the wrapper; every other attribute lands on the button that opens the list.
 * Takes `multiple` for a list where several rows can be picked.
 */
const SelectField = ({
  className,
  popupClassName,
  error = false,
  helperText,
  label,
  onBlur,
  placeholder,
  reserveHelperSpace = false,
  size = "small",
  ...props
}: Props) => (
  <Select
    menuMaxHeight="min(60vh, 24rem)"
    {...props}
    className={classnames(styles.root, styles[size], className)}
    classNames={{ helper: styles.helper }}
    helperText={helperText || (reserveHelperSpace ? "\u00a0" : undefined)}
    invalid={error}
    label={label}
    // Opening the list moves the focus into it. That is not yet leaving the field.
    onBlur={(event) => {
      if (event.currentTarget.getAttribute("aria-expanded") !== "true")
        onBlur?.(event);
    }}
    // A resting label sits where the hint would be, so the two never print over each other.
    placeholder={placeholder ?? (label ? "" : undefined)}
    popupClassName={classnames(styles.popup, popupClassName)}
  />
);

export default SelectField;
