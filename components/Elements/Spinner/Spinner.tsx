"use client";

import classnames from "classnames";
import { Spinner as UirSpinner } from "uireload";
import type { SpinnerProps } from "uireload";

import styles from "./Spinner.module.css";

type Props = Omit<SpinnerProps, "size" | "variant"> & {
  /** Diameter in pixels. */
  size?: number;
};

/** The one busy ring. `label` is what a screen reader says; `tone="inherit"` takes the text colour. */
const Spinner = ({ className, size = 40, ...props }: Props) => (
  <UirSpinner
    {...props}
    className={classnames(styles.root, className)}
    size={size}
  />
);

export default Spinner;
