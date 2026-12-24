"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import classnames from "classnames";
import { Popover as UirPopover } from "uireload";

import { useInnerLayerPress } from "@/components/Elements/hooks/useInnerLayerPress";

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

/**
 * The clear sheet behind an open popover. It takes the press that closes it, so that press never
 * also reaches what lies below. A press that only closed a dropdown inside does not count.
 */
const Backdrop = ({ onPress }: { onPress: () => void }) => {
  const startedInInnerLayer = useInnerLayerPress();

  return createPortal(
    <div
      aria-hidden="true"
      className={styles.backdrop}
      onClick={() => {
        if (!startedInInnerLayer.current) onPress();
      }}
    />,
    document.body,
  );
};

/** A small panel below the control that opened it. Keeps the focus until it is closed. */
const Popover = ({
  align = "end",
  anchorEl,
  className,
  onClose,
  open,
  ...props
}: Props) => (
  <>
    {open ? <Backdrop onPress={onClose} /> : null}
    <UirPopover
      {...props}
      align={align}
      anchor={anchorEl}
      className={classnames(styles.root, className)}
      classNames={{ backdrop: styles.ownBackdrop, content: styles.content }}
      closeOnAnchorOutOfView={false}
      closeOnOutsidePress={false}
      modal
      offset={0}
      onClose={onClose}
      open={open}
    />
  </>
);

export default Popover;
