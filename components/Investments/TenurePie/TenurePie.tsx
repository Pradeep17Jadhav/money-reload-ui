"use client";

import dayjs from "dayjs";
import { ProgressRing } from "uireload";

import styles from "./TenurePie.module.css";

export const tenureProgress = (startDate: string, maturityDate?: string | null) => {
  if (!maturityDate) return 0;
  const start = dayjs(startDate).startOf("day");
  const end = dayjs(maturityDate).startOf("day");
  const now = dayjs().startOf("day");
  const total = end.diff(start, "day");
  if (total <= 0) return 100;
  const elapsed = now.diff(start, "day");
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
};

type Props = {
  percent: number;
};

/** How much of a deposit's term has passed. */
const TenurePie = ({ percent }: Props) => (
  <div className={styles.root}>
    <ProgressRing
      classNames={{ root: styles.ring }}
      label="Tenure completed"
      showValue
      size={44}
      value={percent}
    />
    <span className={styles.caption}>Tenure</span>
  </div>
);

export default TenurePie;
