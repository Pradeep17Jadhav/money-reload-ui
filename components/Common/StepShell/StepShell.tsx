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
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.steps}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <span
            key={i}
            className={classnames(styles.stepDot, { [styles.active]: i + 1 <= step })}
          />
        ))}
        <span>
          Step {step} of {totalSteps}
        </span>
      </div>
    </div>
    {children}
    {footer && <div className={styles.footer}>{footer}</div>}
  </div>
);

export default StepShell;
