"use client";

import { formatPaise } from "@/helpers/money";
import { labelForEnumValue } from "@/constants/investments";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";

import styles from "./InvestmentsPage.module.css";

const InvestmentsPage = () => {
  const { totals, byType, typesPresent, monthlyContribution, isLoading } = useInvestmentOverview();

  const maxInvested = Math.max(0, ...Array.from(byType.values()).map((t) => t.totalInvested));

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Investments</h1>
        <p className={styles.subtitle}>A summary of everything you have put away.</p>
      </div>

      <section className={styles.hero}>
        <div className={styles.heroMain}>
          <div className={styles.heroLabel}>Total worth now</div>
          <div className={styles.heroValue}>
            {isLoading ? "—" : formatPaise(totals.totalCurrentValue)}
          </div>
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Invested</div>
            <div className={styles.statValue}>{isLoading ? "—" : formatPaise(totals.totalInvested)}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Profit / Loss</div>
            <div
              className={`${styles.statValue} ${
                totals.totalProfit >= 0 ? styles.profitPositive : styles.profitNegative
              }`}
            >
              {isLoading ? "—" : formatPaise(totals.totalProfit)}
            </div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Holdings</div>
            <div className={styles.statValue}>{isLoading ? "—" : totals.recordCount}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Monthly contribution</div>
            <div className={styles.statValue}>
              {isLoading ? "—" : formatPaise(monthlyContribution)}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionTitle}>By type</h2>
        {isLoading ? (
          <p className={styles.empty}>Loading…</p>
        ) : typesPresent.length === 0 ? (
          <p className={styles.empty}>No investments recorded yet.</p>
        ) : (
          <div className={styles.breakdown}>
            {typesPresent.map((type) => {
              const bucket = byType.get(type);
              if (!bucket) return null;
              const width = maxInvested > 0 ? Math.max(4, (bucket.totalInvested / maxInvested) * 100) : 0;
              const profit = bucket.totalProfit;
              return (
                <div key={type} className={styles.typeCard} data-testid="investment-type-card">
                  <div className={styles.typeHead}>
                    <div>
                      <div className={styles.typeName}>{labelForEnumValue(type)}</div>
                      <div className={styles.typeCount}>
                        {bucket.recordCount} holding{bucket.recordCount === 1 ? "" : "s"}
                        {bucket.unresolved > 0 ? ` · ${bucket.unresolved} unresolved` : ""}
                      </div>
                    </div>
                    <div className={styles.typeWorth}>{formatPaise(bucket.totalCurrentValue)}</div>
                  </div>

                  <div className={styles.barTrack} aria-hidden="true">
                    <div className={styles.barFill} style={{ width: `${width}%` }} />
                  </div>

                  <div className={styles.typeStats}>
                    <div>
                      <div className={styles.typeStatLabel}>Invested</div>
                      <div className={styles.typeStatValue}>{formatPaise(bucket.totalInvested)}</div>
                    </div>
                    <div>
                      <div className={styles.typeStatLabel}>Worth now</div>
                      <div className={styles.typeStatValue}>{formatPaise(bucket.totalCurrentValue)}</div>
                    </div>
                    <div>
                      <div className={styles.typeStatLabel}>Profit / Loss</div>
                      <div
                        className={`${styles.typeStatValue} ${
                          profit >= 0 ? styles.profitPositive : styles.profitNegative
                        }`}
                      >
                        {formatPaise(profit)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default InvestmentsPage;
