"use client";

import classnames from "classnames";
import { RadioGroup as UirRadioGroup } from "uireload";
import type { RadioGroupProps } from "uireload";

import styles from "./RadioGroup.module.css";

type Props = Omit<RadioGroupProps, "onChange" | "onValueChange" | "size"> & {
  onValueChange: (value: string) => void;
};

/** One choice out of a short list, each on its own row. */
const RadioGroup = ({ className, onValueChange, ...props }: Props) => (
  <UirRadioGroup
    {...props}
    className={classnames(styles.root, className)}
    onValueChange={(value) => {
      if (value !== null) onValueChange(value);
    }}
  />
);

export default RadioGroup;
