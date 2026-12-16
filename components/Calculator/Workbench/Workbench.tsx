import type { ReactNode } from "react";
import classnames from "classnames";

import styles from "./Workbench.module.css";

type Props = {
  /** The form. Sticks to the viewport on wide screens while the results scroll. */
  inputs: ReactNode;
  /** The answer: headline, charts and tables. Takes all the remaining width. */
  results: ReactNode;
  className?: string;
  testId?: string;
};

/**
 * The layout every calculator shares: a fixed-width inputs rail on the left and a fluid
 * results area on the right, so a wide monitor gives its extra width to charts and tables
 * instead of to empty margins. Stacks on tablets and phones, inputs first.
 */
const Workbench = ({ inputs, results, className, testId }: Props) => (
  <div className={classnames(styles.workbench, className)} data-testid={testId}>
    <div className={styles.inputs}>{inputs}</div>
    <div className={styles.results}>{results}</div>
  </div>
);

export default Workbench;
