"use client";

import classnames from "classnames";
import { TabBar } from "uireload";

import styles from "./SegmentedTabs.module.css";

type Option = { value: string; label: string; count?: number; hint?: string };

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  /** Stretches the control, splitting the width evenly between options. */
  fullWidth?: boolean;
  /** Where the control sits in its row. */
  align?: "start" | "center";
  ariaLabel?: string;
};

/** A pill switch between a few views or modes. The caller draws the view itself. */
const SegmentedTabs = ({
  options,
  value,
  onChange,
  className,
  fullWidth = false,
  align = "center",
  ariaLabel,
}: Props) => (
  <TabBar
    className={classnames(styles.root, className, {
      [styles.alignStart]: align === "start",
    })}
    fullWidth={fullWidth}
    items={options.map((option) => ({
      badge: option.count,
      label: option.hint ? (
        <span title={option.hint}>{option.label}</span>
      ) : (
        option.label
      ),
      textValue: option.label,
      value: option.value,
    }))}
    label={ariaLabel}
    onValueChange={onChange}
    value={value}
    variant="pill"
  />
);

export default SegmentedTabs;
