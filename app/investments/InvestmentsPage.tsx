"use client";

import type { ComponentType } from "react";
import { MetricPanel, Meter } from "uireload";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import { LinkCard, SectionHeader } from "@/components/Elements";
import { formatPaise } from "@/helpers/money";
import { labelForEnumValue } from "@/constants/investments";
import { useInvestmentOverview } from "@/components/Investments/useInvestmentOverview";
import Link from "next/link";
import LineChartIcon from "uireload/icons/LineChart";
import CandlestickChartOutlinedIcon from "uireload/icons/CandlestickChartOutlined";
import CoinsOutlinedIcon from "uireload/icons/CoinsOutlined";
import DonutChartIcon from "uireload/icons/DonutChart";
import PiggyBankOutlinedIcon from "uireload/icons/PiggyBankOutlined";
import SyncIcon from "uireload/icons/Sync";
import { InvestmentType } from "@/types/FinanceTypes";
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

type TypeIcon = ComponentType<{ size?: string }>;

/** The icon each type has on the other pages: FDs, RDs, funds and stocks. Other types get the savings coins. */
const TYPE_ICONS: Partial<Record<InvestmentType, TypeIcon>> = {
  [InvestmentType.FD]: PiggyBankOutlinedIcon,
  [InvestmentType.RD]: SyncIcon,
  [InvestmentType.SIP]: DonutChartIcon,
  [InvestmentType.MUTUAL_FUND]: DonutChartIcon,
  [InvestmentType.STOCKS]: CandlestickChartOutlinedIcon,
};

const InvestmentsPage = () => {
  const {
    totals,
    byType,
    typesPresent,
    monthlyContribution,
    isLoading,
    market,
    error,
  } = useInvestmentOverview();

  const maxInvested = Math.max(
    0,
    ...Array.from(byType.values()).map((t) => t.totalInvested),
  );

  const shown = (value: string | number) => (isLoading ? "—" : value);

  return (
    <RequireAuth>
      <WorkspacePage
        title="Investments"
        subtitle="A summary of everything you have put away."
      >
        <div className={styles.page}>
          <HeroPanel
            items={[
              { label: "Invested", value: shown(formatPaise(totals.totalInvested)) },
              { label: "Profit / Loss", value: shown(formatPaise(totals.totalProfit)) },
              { label: "Holdings", value: shown(totals.recordCount) },
              { label: "Monthly contribution", value: shown(formatPaise(monthlyContribution)) },
            ]}
            label="Total worth now"
            value={shown(formatPaise(totals.totalCurrentValue))}
          />

          <section>
            <SectionHeader className={styles.sectionTitle} size="sm" title="Market investments" />
            <div className={styles.tiles}>
              <StocksTile summary={market?.stocks.summary} error={error} />
              <FundsTile summary={market?.funds.summary} error={error} />
            </div>
            <p className={styles.tilesNote}>
              Valued at live prices and NAVs, separately from the totals above.{" "}
              <Link href={PATHS.PORTFOLIO}>
                Allocation, growth and capital gains
              </Link>
            </p>
          </section>

          <section>
            <SectionHeader className={styles.sectionTitle} size="sm" title="By type" />
            {isLoading ? (
              <LoadingState label="Loading investments" />
            ) : typesPresent.length === 0 ? (
              <EmptyState
                icon={<LineChartIcon size="1.5rem" />}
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
                  const TypeIconComponent = TYPE_ICONS[type] ?? CoinsOutlinedIcon;
                  return (
                    <MetricPanel
                      key={type}
                      caption={`${bucket.recordCount} holding${bucket.recordCount === 1 ? "" : "s"}${bucket.unresolved > 0 ? ` · ${bucket.unresolved} unresolved` : ""}`}
                      className={styles.typeCard}
                      classNames={{ items: styles.typeItems }}
                      data-testid="investment-type-card"
                      items={[
                        { label: "Invested", value: formatPaise(bucket.totalInvested) },
                        {
                          label: "Profit / Loss",
                          value: (
                            <span
                              className={
                                profit >= 0
                                  ? styles.profitPositive
                                  : styles.profitNegative
                              }
                            >
                              {formatPaise(profit)}
                            </span>
                          ),
                        },
                      ]}
                      label={
                        <span className={styles.typeLabel}>
                          <TypeIconComponent size="1rem" aria-hidden="true" />
                          {labelForEnumValue(type)}
                        </span>
                      }
                      size="sm"
                      value={formatPaise(bucket.totalCurrentValue)}
                    >
                      <div className={styles.meter}>
                        <Meter
                          aria-hidden="true"
                          label="Invested, next to the largest type"
                          showLabel={false}
                          showValue={false}
                          value={width}
                        />
                      </div>
                    </MetricPanel>
                  );
                })}
              </div>
            )}
          </section>

          <nav className={styles.shortcuts} aria-label="Investment pages">
            <LinkCard
              description="Value today and at maturity"
              href={PATHS.FD}
              icon={<PiggyBankOutlinedIcon />}
              title="Fixed deposits"
            />
            <LinkCard
              description="Monthly deposits and returns"
              href={PATHS.RD}
              icon={<SyncIcon />}
              title="Recurring deposits"
            />
          </nav>
        </div>
      </WorkspacePage>
    </RequireAuth>
  );
};

export default InvestmentsPage;
