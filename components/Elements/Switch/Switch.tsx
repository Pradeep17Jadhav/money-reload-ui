"use client";

import classnames from "classnames";
import { Switch as UirSwitch } from "uireload";
import type { SwitchProps } from "uireload";

import styles from "./Switch.module.css";

type Props = Omit<SwitchProps, "size">;

/** A wide pill track with a floating white knob. */
const Switch = ({ className, ...props }: Props) => (
  <UirSwitch {...props} className={classnames(styles.root, className)} />
);

export default Switch;
