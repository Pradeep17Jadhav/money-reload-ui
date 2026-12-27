"use client";

import classnames from "classnames";
import { TimeField as UirTimeField } from "uireload";
import type { TimeFieldProps } from "uireload";

import styles from "./TimeField.module.css";

/** A time of day, `HH:mm`, typed or picked. Drawn like `DateField`. */
const TimeField = ({ className, ...props }: TimeFieldProps) => (
  <UirTimeField
    {...props}
    className={classnames(styles.root, className)}
    classNames={{ helper: styles.helper }}
  />
);

export default TimeField;
