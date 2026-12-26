"use client";

import type { ReactNode } from "react";

import styles from "./DepositPhoneCard.module.css";

export type PhoneFigure = {
  label: string;
  value: ReactNode;
};

type Props = {
  title: string;
  subtitle: ReactNode;
  leading: ReactNode;
  trailing: ReactNode;
  /** The few figures a phone shows, each with its label. */
  figures: PhoneFigure[];
  onOpen: () => void;
  testId?: string;
};

/**
 * A deposit on a phone: the name, the few figures that matter and nothing else. Tapping it
 * opens the full details in a dialog.
 */
const DepositPhoneCard = ({
  title,
  subtitle,
  leading,
  trailing,
  figures,
  onOpen,
  testId,
}: Props) => (
  <div
    className={styles.card}
    data-testid={testId}
    role="button"
    tabIndex={0}
    aria-label={`Show details for ${title}`}
    onClick={onOpen}
    onKeyDown={(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onOpen();
      }
    }}
  >
    <div className={styles.head}>
      {leading}
      <div className={styles.titles}>
        <span className={styles.title}>{title}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </div>
      <div className={styles.trailing}>{trailing}</div>
    </div>

    <dl className={styles.figures}>
      {figures.map((figure) => (
        <div className={styles.figure} key={figure.label}>
          <dt>{figure.label}</dt>
          <dd>{figure.value}</dd>
        </div>
      ))}
    </dl>
  </div>
);

export default DepositPhoneCard;
