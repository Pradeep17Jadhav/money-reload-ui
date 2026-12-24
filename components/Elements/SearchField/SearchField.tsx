"use client";

import classnames from "classnames";
import { Combobox } from "uireload";
import type { ComboboxProps } from "uireload";

import styles from "./SearchField.module.css";

type Props<T> = Omit<
  ComboboxProps<T>,
  "filterOptions" | "invalid" | "onChange" | "size"
> & {
  error?: boolean;
};

/**
 * A text box that suggests matches the server found, so nothing is filtered again here.
 *
 * `allowCustomValue` lets text that matches nothing stand; the list then stays hidden while it is
 * empty instead of saying so.
 */
const SearchField = <T,>({
  allowCustomValue = false,
  className,
  error = false,
  popupClassName,
  ...props
}: Props<T>) => (
  <Combobox<T>
    {...props}
    allowCustomValue={allowCustomValue}
    autoHighlight={false}
    className={classnames(styles.root, className)}
    classNames={{ helper: styles.helper }}
    filterOptions={false}
    floatingLabel={Boolean(props.label)}
    fullWidth
    invalid={error}
    noOptionsText={allowCustomValue ? null : undefined}
    popupClassName={classnames(styles.popup, popupClassName)}
  />
);

export default SearchField;
