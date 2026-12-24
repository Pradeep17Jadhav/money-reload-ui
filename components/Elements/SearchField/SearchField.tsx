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

const keepAll = <T,>(options: readonly T[]): readonly T[] => options;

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
  options,
  popupClassName,
  ...props
}: Props<T>) => (
  <Combobox<T>
    {...props}
    allowCustomValue={allowCustomValue}
    autoHighlight={false}
    className={classnames(styles.root, className)}
    classNames={{ helper: styles.helper }}
    filterOptions={keepAll}
    fullWidth
    invalid={error}
    options={options}
    popupClassName={classnames(styles.popup, popupClassName, {
      [styles.hidden]:
        allowCustomValue && !props.loading && options.length === 0,
    })}
  />
);

export default SearchField;
