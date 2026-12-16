"use client";

import { formatPaise } from "@/helpers/money";
import { labelForEnumValue } from "@/constants/investments";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";
import Link from "next/link";
import ShowChartOutlinedIcon from "@mui/icons-material/ShowChartOutlined";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import StocksTile, {
  FundsTile,
} from "@/components/Stocks/StocksTile/StocksTile";
import {
  EmptyState,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { PATHS } from "@/constants/path";

import styles from "./InvestmentsPage.module.css";

const InvestmentsPage = () => {
  const { totals, byType, typesPresent, monthlyContribution, isLoading } =
    useInvestmentOverview();

  const maxInvested = Math.max(
    0,
    ...Array.from(byType.values()).map((t) => t.totalInvested),
  );

  return (
    <RequireAuth>
      <WorkspacePage
        title="Investments"
        subtitle="A summary of everything you have put away."
      >
        <div className={styles.page}>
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
                <div className={styles.statValue}>
                  {isLoading ? "—" : formatPaise(totals.totalInvested)}
                </div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statLabel}>Profit / Loss</div>
                <div
                  className={`${styles.statValue} ${
                    totals.totalProfit >= 0
                      ? styles.profitPositive
                      : styles.profitNegative
                  }`}
                >
                  {isLoading ? "—" : formatPaise(totals.totalProfit)}
                </div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statLabel}>Holdings</div>
                <div className={styles.statValue}>
                  {isLoading ? "—" : totals.recordCount}
                </div>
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
            <h2 className={styles.sectionTitle}>Market investments</h2>
            <div className={styles.tiles}>
              <StocksTile />
              <FundsTile />
            </div>
            <p className={styles.tilesNote}>
              Valued at live prices and NAVs, separately from the totals above.{" "}
              <Link href={PATHS.PORTFOLIO}>
                Allocation, growth and capital gains
              </Link>
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>By type</h2>
            {isLoading ? (
              <LoadingState label="Loading investments" />
            ) : typesPresent.length === 0 ? (
              <EmptyState
                icon={<ShowChartOutlinedIcon />}
                title="No investments recorded yet."
                message="Add a fixed or recurring deposit to start tracking what you have saved."
              />
            ) : (
              <div className={styles.breakdown}>
                {typesPresent.map((type) => {
                  const bucket = byType.get(type);
                  if (!bucket) return null;
                  const width =
                    maxInvested > 0
                      ? Math.max(4, (bucket.totalInvested / maxInvested) * 100)
                      : 0;
                  const profit = bucket.totalProfit;
                  return (
                    <div
                      key={type}
                      className={styles.typeCard}
                      data-testid="investment-type-card"
                    >
                      <div className={styles.typeHead}>
                        <div>
                          <div className={styles.typeName}>
                            {labelForEnumValue(type)}
                          </div>
                          <div className={styles.typeCount}>
                            {bucket.recordCount} holding
                            {bucket.recordCount === 1 ? "" : "s"}
                            {bucket.unresolved > 0
                              ? ` · ${bucket.unresolved} unresolved`
                              : ""}
                          </div>
                        </div>
                        <div className={styles.typeWorth}>
                          {formatPaise(bucket.totalCurrentValue)}
                        </div>
                      </div>

                      <div className={styles.barTrack} aria-hidden="true">
                        <div
                          className={styles.barFill}
                          style={{ width: `${width}%` }}
                        />
                      </div>

                      <div className={styles.typeStats}>
                        <div>
                          <div className={styles.typeStatLabel}>Invested</div>
                          <div className={styles.typeStatValue}>
                            {formatPaise(bucket.totalInvested)}
                          </div>
                        </div>
                        <div>
                          <div className={styles.typeStatLabel}>Worth now</div>
                          <div className={styles.typeStatValue}>
                            {formatPaise(bucket.totalCurrentValue)}
                          </div>
                        </div>
                        <div>
                          <div className={styles.typeStatLabel}>
                            Profit / Loss
                          </div>
                          <div
                            className={`${styles.typeStatValue} ${
                              profit >= 0
                                ? styles.profitPositive
                                : styles.profitNegative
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

          <nav className={styles.shortcuts} aria-label="Investment pages">
            <Link href={PATHS.FD} className={styles.shortcut}>
              <span className={styles.shortcutIcon}>
                <SavingsOutlinedIcon fontSize="small" />
              </span>
              <span className={styles.shortcutText}>
                <span className={styles.shortcutTitle}>Fixed deposits</span>
                <span className={styles.shortcutHint}>
                  Value today and at maturity
                </span>
              </span>
              <ChevronRightRoundedIcon className={styles.shortcutChevron} />
            </Link>
            <Link href={PATHS.RD} className={styles.shortcut}>
              <span className={styles.shortcutIcon}>
                <AutorenewOutlinedIcon fontSize="small" />
              </span>
              <span className={styles.shortcutText}>
                <span className={styles.shortcutTitle}>Recurring deposits</span>
                <span className={styles.shortcutHint}>
                  Monthly deposits and returns
                </span>
              </span>
              <ChevronRightRoundedIcon className={styles.shortcutChevron} />
            </Link>
          </nav>
        </div>
      </WorkspacePage>
    </RequireAuth>
  );
};

export default InvestmentsPage;
