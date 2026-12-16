import React from "react";
import classnames from "classnames";

import styles from "./StepShell.module.css";

type Props = {
  title: string;
  step: number;
  totalSteps: number;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

const StepShell = ({ title, step, totalSteps, children, footer }: Props) => (
  <div className={styles.root}>
    <div className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.steps}>
        <span className={styles.track} aria-hidden="true">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span
              key={i}
              className={classnames(styles.stepDot, {
                [styles.active]: i + 1 <= step,
              })}
            />
          ))}
        </span>
        <span>
          Step {step} of {totalSteps}
        </span>
      </div>
    </div>
    <div className={styles.body}>{children}</div>
    {footer && <div className={styles.footer}>{footer}</div>}
  </div>
);

export default StepShell;
