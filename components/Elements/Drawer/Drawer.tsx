"use client";

import type { ReactNode } from "react";
import classnames from "classnames";
import { Drawer as UirDrawer } from "uireload";
import { useBackToClose } from "@/hooks/Common/useBackToClose";

import styles from "./Drawer.module.css";

type Props = {
  id?: string;
  open: boolean;
  onClose: () => void;
  /** The edge it slides in from. */
  placement: "inline-start" | "inline-end" | "block-end";
  /** What it is, for screen readers. */
  label: string;
  className?: string;
  children: ReactNode;
};

/** A panel that slides in over the page. It brings no header: the children draw their own. */
const Drawer = ({ className, label, ...props }: Props) => {
  useBackToClose(props.open, props.onClose);

  return (
    <UirDrawer
      {...props}
      aria-label={label}
      className={classnames(styles.root, className)}
      classNames={{ backdrop: styles.backdrop, body: styles.body }}
      initialFocus="container"
      modal
      showClose={false}
      transition="slide"
    />
  );
};

export default Drawer;
