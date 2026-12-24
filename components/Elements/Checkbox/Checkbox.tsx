"use client";

import classnames from "classnames";
import { Checkbox as UirCheckbox } from "uireload";
import type { CheckboxProps } from "uireload";

import styles from "./Checkbox.module.css";

type Props = Omit<CheckboxProps, "onChange" | "size"> & {
  "data-testid"?: string;
};

/** A tick box joined to its label. Attributes land on the real input. */
const Checkbox = ({ className, ...props }: Props) => (
  <UirCheckbox
    {...props}
    className={classnames(styles.root, className)}
    classNames={{ label: styles.label }}
  />
);

export default Checkbox;
