"use client";

import classnames from "classnames";
import { Slider as UirSlider } from "uireload";

import styles from "./Slider.module.css";

type Props = {
  /** What it sets, for screen readers. The visible label sits outside the control. */
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  className?: string;
};

/** A one-thumb slider. The number itself is shown, and can be typed, next to it. */
const Slider = ({ className, onValueChange, value, ...props }: Props) => (
  <UirSlider
    {...props}
    className={classnames(styles.root, className)}
    classNames={{ header: styles.header }}
    onValueChange={([next]) => {
      if (next !== undefined) onValueChange(next);
    }}
    value={[value]}
  />
);

export default Slider;
