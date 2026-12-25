"use client";

import type { ReactNode } from "react";
import classnames from "classnames";
import { KeyValueList } from "uireload";

import styles from "./FactGrid.module.css";

export type Fact = {
  label: string;
  value: ReactNode;
  /** A smaller line under the value, such as what it is made of. */
  note?: ReactNode;
  testId?: string;
};

type Props = {
  facts: Fact[];
  /** `lg` for the figures a panel is about. */
  size?: "md" | "lg";
  className?: string;
  testId?: string;
};

/** A few facts side by side, each with its label above it. They wrap when room runs out. */
const FactGrid = ({ facts, size = "md", className, testId }: Props) => (
  <KeyValueList
    className={classnames(styles.grid, className)}
    classNames={{ item: styles.item, label: styles.label, value: styles.value }}
    data-size={size}
    data-testid={testId}
    items={facts.map((fact) => ({
      id: fact.label,
      label: fact.label,
      value: (
        <>
          <span data-testid={fact.testId}>{fact.value}</span>
          {fact.note && <small className={styles.note}>{fact.note}</small>}
        </>
      ),
    }))}
    layout="stacked"
  />
);

export default FactGrid;
