"use client";

import classnames from "classnames";
import { MetricPanel } from "uireload";
import type { MetricPanelProps } from "uireload";

import styles from "./HeroPanel.module.css";

type Props = Omit<
  MetricPanelProps,
  "classNames" | "labelAs" | "tone" | "variant"
> & {
  testId?: string;
};

/**
 * The one figure that matters on a page, on the brand gradient, with the figures behind it
 * underneath. `data-tone="up"` or `"down"` on a value colours it for the dark ground.
 */
const HeroPanel = ({ className, testId, ...props }: Props) => (
  <MetricPanel
    {...props}
    className={classnames(styles.banner, className)}
    classNames={{
      caption: styles.caption,
      item: styles.stat,
      items: styles.stats,
      label: styles.label,
      value: styles.value,
    }}
    data-testid={testId}
    labelAs="span"
    variant="solid"
  />
);

export default HeroPanel;
