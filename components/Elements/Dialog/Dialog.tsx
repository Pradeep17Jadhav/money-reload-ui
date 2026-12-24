"use client";

import { createRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import classnames from "classnames";
import { Dialog as UirDialog } from "uireload";

import { useInnerLayerPress } from "@/components/Elements/hooks/useInnerLayerPress";

import styles from "./Dialog.module.css";

type Props = {
  open: boolean;
  /** Left out while the dialog may not be dismissed. */
  onClose?: () => void;
  size?: "xs" | "sm" | "md";
  fullScreen?: boolean;
  /** Names a dialog that has no `DialogTitle`. */
  label?: string;
  className?: string;
  "aria-busy"?: boolean;
  "data-testid"?: string;
  children: ReactNode;
};

/** The surface itself takes the focus on opening, unless a field inside asked for it. */
const createFocusRefs = () => {
  const surfaceRef = createRef<HTMLDivElement>();
  const initialFocus: RefObject<HTMLElement | null> = {
    get current() {
      const focused = document.activeElement;
      return focused instanceof HTMLElement &&
        surfaceRef.current?.contains(focused)
        ? focused
        : surfaceRef.current;
    },
  };
  return { surfaceRef, initialFocus };
};

/** The bare modal surface. Screens use `AppDialog`, which adds the app's sizing on phones. */
const Dialog = ({
  className,
  onClose,
  size = "sm",
  ...props
}: Props) => {
  const [{ surfaceRef, initialFocus }] = useState(createFocusRefs);
  const startedInInnerLayer = useInnerLayerPress();

  return (
    <UirDialog
      {...props}
      className={classnames(styles.root, styles[size], className)}
      classNames={{
        backdrop: styles.backdrop,
        content: styles.content,
      }}
      fullWidth
      initialFocus={initialFocus}
      maxWidth={size}
      onClose={(reason) => {
        if (reason === "backdrop-press" && startedInInnerLayer.current) return;
        onClose?.();
      }}
      ref={surfaceRef}
    />
  );
};

export { DialogActions, DialogContent, DialogTitle } from "uireload";
export default Dialog;
