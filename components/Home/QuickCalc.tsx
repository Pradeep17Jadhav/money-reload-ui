"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Slider from "@mui/material/Slider";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useCurrency } from "@/contexts/currency";
import { calculateEmi } from "@/sdk/finance/loan";
import { fixedDepositValue, sipValue } from "@/sdk/finance/returns";

import styles from "./QuickCalc.module.css";

type Mode = "sip" | "emi" | "fd";

const MODES: Record<
  Mode,
  { tab: string; href: string; amountLabel: string }
> = {
  sip: {
    tab: "SIP",
    href: "/sip-calculator",
    amountLabel: "Monthly investment",
  },
  emi: {
    tab: "Loan EMI",
    href: "/loan-emi-calculator",
    amountLabel: "Loan amount",
  },
  fd: {
    tab: "Fixed deposit",
    href: "/fd-calculator",
    amountLabel: "Deposit",
  },
};

/** Ranges scale with the currency: rupee amounts are roughly 80x dollar ones. */
const rangesFor = (isINR: boolean) => {
  const k = isINR ? 1 : 1 / 80;
  const round = (value: number) => Math.max(1, Math.round(value));
  return {
    sip: { amount: [round(500 * k), round(200000 * k), round(500 * k)], rate: [1, 30, 0.5], years: [1, 40, 1] },
    emi: { amount: [round(100000 * k), round(20000000 * k), round(50000 * k)], rate: [1, 20, 0.1], years: [1, 30, 1] },
    fd: { amount: [round(5000 * k), round(10000000 * k), round(5000 * k)], rate: [1, 12, 0.1], years: [1, 10, 1] },
  } as const;
};

const defaultsFor = (isINR: boolean) => {
  const k = isINR ? 1 : 1 / 80;
  return {
    sip: { amount: Math.round(10000 * k), rate: 12, years: 15 },
    emi: { amount: Math.round(2500000 * k), rate: 8.5, years: 20 },
    fd: { amount: Math.round(100000 * k), rate: 7, years: 5 },
  };
};

/**
 * A live mini calculator for the landing page hero: three tabs, three sliders each, and
 * the answer updating as you drag. Uses the same sdk maths as the full calculators.
 */
const QuickCalc = () => {
  const { formatAmount, isINR } = useCurrency();
  const [mode, setMode] = useState<Mode>("sip");
  const [values, setValues] = useState(() => defaultsFor(isINR));
  const ranges = useMemo(() => rangesFor(isINR), [isINR]);

  // A currency switch resets to sensible amounts for that currency.
  const [lastINR, setLastINR] = useState(isINR);
  if (lastINR !== isINR) {
    setLastINR(isINR);
    setValues(defaultsFor(isINR));
  }

  const current = values[mode];
  const range = ranges[mode];

  const result = useMemo(() => {
    const { amount, rate, years } = current;
    if (mode === "sip") {
      const value = sipValue({
        monthlyAmount: amount,
        rate,
        tenure: { years, months: 0, days: 0 },
      });
      const invested = amount * years * 12;
      return {
        headline: "Estimated value",
        value,
        parts: [
          { label: "Invested", value: invested },
          { label: "Gains", value: value - invested },
        ],
      };
    }
    if (mode === "emi") {
      const months = years * 12;
      const emi = calculateEmi(amount, rate, months);
      const total = emi * months;
      return {
        headline: "Monthly EMI",
        value: emi,
        parts: [
          { label: "Principal", value: amount },
          { label: "Interest", value: total - amount },
        ],
      };
    }
    const value = fixedDepositValue({
      amount,
      rate,
      tenure: { years, months: 0, days: 0 },
      compoundingsPerYear: 4,
    });
    return {
      headline: "Maturity value",
      value,
      parts: [
        { label: "Deposit", value: amount },
        { label: "Interest", value: value - amount },
      ],
    };
  }, [current, mode]);

  const total = result.parts[0].value + result.parts[1].value;
  const share = total > 0 ? (result.parts[0].value / total) * 100 : 50;

  const update = (key: "amount" | "rate" | "years", value: number) =>
    setValues((all) => ({ ...all, [mode]: { ...all[mode], [key]: value } }));

  const rows: { key: "amount" | "rate" | "years"; label: string; display: string }[] = [
    { key: "amount", label: MODES[mode].amountLabel, display: formatAmount(current.amount, 0) },
    { key: "rate", label: mode === "emi" ? "Interest rate" : "Expected return", display: `${current.rate}%` },
    { key: "years", label: "Duration", display: `${current.years} yrs` },
  ];

  return (
    <div className={styles.card}>
      <div className={styles.tabs} role="tablist" aria-label="Quick calculator">
        {(Object.keys(MODES) as Mode[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={styles.tab}
            onClick={() => setMode(key)}
          >
            {MODES[key].tab}
          </button>
        ))}
      </div>

      <div className={styles.result} aria-live="polite">
        <span className={styles.resultLabel}>{result.headline}</span>
        <span className={styles.resultValue}>
          {formatAmount(Math.round(result.value), 0)}
        </span>
        <div className={styles.bar} aria-hidden="true">
          <span style={{ width: `${share}%` }} />
        </div>
        <div className={styles.parts}>
          {result.parts.map((part, index) => (
            <span key={part.label} className={styles.part}>
              <i className={index === 0 ? styles.dotA : styles.dotB} />
              {part.label}
              <strong>{formatAmount(Math.round(part.value), 0)}</strong>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.fields}>
        {rows.map((row) => {
          const [min, max, step] = range[row.key];
          return (
            <div key={row.key} className={styles.field}>
              <div className={styles.fieldHead}>
                <span>{row.label}</span>
                <strong>{row.display}</strong>
              </div>
              <Slider
                size="small"
                min={min}
                max={max}
                step={step}
                value={current[row.key]}
                onChange={(_, value) => update(row.key, value as number)}
                aria-label={row.label}
              />
            </div>
          );
        })}
      </div>

      <Link href={MODES[mode].href} className={styles.more}>
        Open the full {MODES[mode].tab} calculator
        <ArrowForwardRoundedIcon fontSize="small" />
      </Link>
    </div>
  );
};

export default QuickCalc;
