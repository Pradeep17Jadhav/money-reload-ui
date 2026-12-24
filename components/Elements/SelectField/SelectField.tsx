"use client";

import classnames from "classnames";
import { Select } from "uireload";
import type { OmitProps, SelectProps } from "uireload";

import styles from "./SelectField.module.css";

type OwnProps = {
  error?: boolean;
  size?: "small" | "medium";
  "data-testid"?: string;
};

type Props = OmitProps<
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
  size = "small",
  ...props
}: Props) => (
  <Select
    menuMaxHeight="min(60vh, 24rem)"
    {...props}
    className={classnames(styles.root, styles[size], className)}
    classNames={{ helper: styles.helper }}
    floatingLabel={Boolean(props.label)}
    invalid={error}
    popupClassName={classnames(styles.popup, popupClassName)}
  />
);

export default SelectField;
