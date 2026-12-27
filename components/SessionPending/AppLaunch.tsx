"use client";

import SessionPending from "@/components/SessionPending/SessionPending";
import styles from "./AppLaunch.module.css";

type Props = {
  label: string;
};

/**
 * What a signed-in visitor sees while their data loads. On a phone it is a full-screen launch
 * screen, like an installed app: the name, placeholder cards and a thin progress line, with no
 * page frame behind it. On a larger screen it is the usual spinner.
 */
const AppLaunch = ({ label }: Props) => (
  <>
    <div className={styles.desktop}>
      <SessionPending label={label} />
    </div>
    <div className={styles.phone} role="status" aria-live="polite" aria-label={label}>
      <span className={styles.brand}>MoneyReload</span>
      <div className={styles.cards} aria-hidden="true">
        <span className={styles.card} />
        <span className={styles.card} />
        <span className={styles.card} />
      </div>
      <div className={styles.progress} aria-hidden="true">
        <span className={styles.progressFill} />
      </div>
    </div>
  </>
);

export default AppLaunch;
