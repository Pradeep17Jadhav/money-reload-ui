"use client";

import React from "react";
import { PageHeader, Stepper } from "uireload";

import styles from "./StepShell.module.css";

type Props = {
  title: string;
  /** What each step is about, in order. */
  steps: string[];
  /** The step on screen, from 1. */
  step: number;
  /** Goes back to a step that is done. */
  onStepChange: (step: number) => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

/** A focused, centred card for a form that is filled in step by step. */
const StepShell = ({
  title,
  steps,
  step,
  onStepChange,
  children,
  footer,
}: Props) => (
  <div className={styles.root}>
    <PageHeader className={styles.header} title={title}>
      <Stepper
        active={step - 1}
        label={title}
        onStepChange={(index) => onStepChange(index + 1)}
        size="sm"
        steps={steps.map((label) => ({ label }))}
        variant="bar"
      />
    </PageHeader>
    <div className={styles.body}>{children}</div>
    {footer && <div className={styles.footer}>{footer}</div>}
  </div>
);

export default StepShell;
