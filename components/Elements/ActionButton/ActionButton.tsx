"use client";

import type { ElementType } from "react";
import classnames from "classnames";
import { Button } from "uireload";
import type { ButtonProps } from "uireload";

import styles from "./ActionButton.module.css";

/**
 * The pill button of dialogs, tables and the landing page: `solid` for the main action,
 * `outline` for a second one, and `ghost` (the default) for the quiet rest.
 */
const ActionButton = <C extends ElementType = "button">({
  className,
  size = "md",
  tone = "primary",
  variant = "ghost",
  ...props
}: ButtonProps<C>) => (
  <Button
    {...(props as ButtonProps)}
    className={classnames(styles.root, styles[variant], className)}
    size={size}
    tone={tone}
    variant={variant}
  />
);

export default ActionButton;
