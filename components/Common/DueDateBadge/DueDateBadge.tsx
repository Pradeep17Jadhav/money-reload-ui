import React from "react";
import classnames from "classnames";

import styles from "./DueDateBadge.module.css";

type Props = {
  date: string | null;
  overdue?: boolean;
};

const DueDateBadge = ({ date, overdue }: Props) => {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00.000Z`);
  const day = d.getUTCDate();
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });

  return (
    <div className={classnames(styles.badge, { [styles.overdue]: overdue })}>
      <span className={styles.day}>{day}</span>
      <span className={styles.month}>{month}</span>
    </div>
  );
};

export default DueDateBadge;
