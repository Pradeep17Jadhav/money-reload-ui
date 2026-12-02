"use client";

import dayjs from "dayjs";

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

const TenurePie = ({ percent }: Props) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, flexShrink: 0 }}>
      <svg width="44" height="44" viewBox="0 0 44 44" aria-label={`${clamped}% tenure completed`}>
        <circle cx="22" cy="22" r={r} stroke="var(--border-color)" strokeWidth="5" fill="none" />
        <circle
          cx="22"
          cy="22"
          r={r}
          stroke="var(--primary, #1976d2)"
          strokeWidth="5"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 22 22)"
        />
        <text x="22" y="25" textAnchor="middle" fontSize="9" fill="var(--foreground-primary)">
          {clamped}%
        </text>
      </svg>
      <span style={{ fontSize: 10, color: "var(--foreground-secondary)" }}>Tenure</span>
    </div>
  );
};

export default TenurePie;
