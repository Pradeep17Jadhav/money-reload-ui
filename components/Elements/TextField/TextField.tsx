"use client";

import classnames from "classnames";
import { Textbox } from "uireload";
import type { TextboxProps } from "uireload";

import styles from "./TextField.module.css";

type Props = Omit<TextboxProps, "invalid" | "size" | "variant"> & {
  error?: boolean;
  size?: "small" | "medium";
  "data-testid"?: string;
};

/**
 * The one text box: a tonal field whose label floats onto its top edge.
 *
 * `className` styles the wrapper; every other attribute lands on the input itself. A multiline
 * box grows with its text unless `rows` fixes its height.
 */
const TextField = ({
  className,
  classNames,
  error = false,
  size = "small",
  multiline = false,
  rows,
  minRows,
  ...props
}: Props) => (
  <Textbox
    {...props}
    className={classnames(styles.root, styles[size], className)}
    classNames={{
      ...classNames,
      helper: classnames(styles.helper, classNames?.helper),
    }}
    invalid={error}
    multiline={multiline}
    rows={rows}
    minRows={multiline && rows === undefined ? (minRows ?? 1) : minRows}
    variant="outlined"
  />
);

export default TextField;
