"use client";

import type { ReactNode } from "react";
import classnames from "classnames";
import { Popover as UirPopover } from "uireload";

import styles from "./Popover.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  /** The element it opens below. */
  anchorEl: Element | null;
  /** Which edge of the anchor it lines up with. */
  align?: "start" | "end";
  /** What it is, for screen readers. */
  label: string;
  id?: string;
  className?: string;
  children: ReactNode;
};

/** A small panel below the control that opened it. Keeps the focus until it is closed. */
const Popover = ({
  align = "end",
  anchorEl,
  className,
  ...props
}: Props) => (
  <UirPopover
    {...props}
    align={align}
    anchor={anchorEl}
    backdrop="clear"
    className={classnames(styles.root, className)}
    classNames={{ content: styles.content }}
    closeOnAnchorOutOfView={false}
    modal
    offset={0}
  />
);

export default Popover;
