"use client";

import type { ReactNode } from "react";
import { Snackbar } from "uireload";

type Props = {
  open: boolean;
  onClose: () => void;
  "data-testid"?: string;
  children: ReactNode;
};

/** A short "it worked" message at the bottom of the screen. It leaves by itself after a while. */
const Toast = (props: Props) => (
  <Snackbar
    {...props}
    duration={5000}
    placement="bottom-center"
    showClose
    tone="success"
  />
);

export default Toast;
