"use client";

import classnames from "classnames";
import { PasswordField as UirPasswordField } from "uireload";
import type { PasswordFieldProps } from "uireload";

import styles from "../TextField/TextField.module.css";

type Props = Omit<PasswordFieldProps, "invalid" | "size" | "variant"> & {
  error?: boolean;
  "data-testid"?: string;
};

/** Looks like `TextField`, with a button that shows the password. */
const PasswordField = ({
  className,
  classNames,
  error = false,
  ...props
}: Props) => (
  <UirPasswordField
    {...props}
    className={className}
    classNames={{
      ...classNames,
      field: classnames(styles.root, styles.small, classNames?.field),
    }}
    invalid={error}
    variant="outlined"
  />
);

export default PasswordField;
