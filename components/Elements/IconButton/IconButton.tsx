"use client";

import classnames from "classnames";
import { IconButton as UirIconButton } from "uireload";
import type { IconButtonProps } from "uireload";

import styles from "./IconButton.module.css";

type Props = Omit<IconButtonProps, "shape" | "variant"> & {
  /** What it does, for screen readers: the icon alone does not say. */
  "aria-label": string;
};

/** A quiet button that holds one icon. */
const IconButton = ({
  className,
  size = "md",
  tone = "neutral",
  ...props
}: Props) => (
  <UirIconButton
    {...props}
    className={classnames(styles.root, className)}
    size={size}
    tone={tone}
    variant="ghost"
  />
);

export default IconButton;
