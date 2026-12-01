import React from "react";

import styles from "./MobilePageShell.module.css";

type Props = {
  children: React.ReactNode;
  className?: string;
};

const MobilePageShell = ({ children, className }: Props) => (
  <main className={`${styles.shell} ${className ?? ""}`}>
    <div className={styles.inner}>{children}</div>
  </main>
);

export default MobilePageShell;
