import type { ReactNode } from "react";
import classnames from "classnames";

import styles from "./DialogPreview.module.css";

type Fact = { label: string; value: ReactNode };

export type DialogPreviewProps = {
  icon: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** The figure the dialog is about. */
  amount?: ReactNode;
  /** Short facts, such as the dates. Two are joined by a line, from the first to the last. */
  facts?: Fact[];
  /** Two facts that are not a start and an end, so no line joins them. */
  isApart?: boolean;
  testId?: string;
};

/** What a dialog is about, on ink above its fields. It follows the form as it is filled in. */
const DialogPreview = ({
  icon,
  title,
  subtitle,
  amount,
  facts = [],
  isApart = false,
  testId,
}: DialogPreviewProps) => (
  <div className={styles.preview} data-testid={testId}>
    <div className={styles.head}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.copy}>
        <b>{title}</b>
        {subtitle && <span>{subtitle}</span>}
      </span>
      {amount && <span className={styles.amount}>{amount}</span>}
    </div>
    {facts.length > 0 && (
      <dl
        className={classnames(styles.facts, {
          [styles.joined]: facts.length === 2 && !isApart,
          [styles.many]: facts.length > 3,
        })}
      >
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    )}
  </div>
);

export default DialogPreview;
