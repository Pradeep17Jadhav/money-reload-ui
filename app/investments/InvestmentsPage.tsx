"use client";

import type { ComponentType } from "react";
import { MetricPanel, Meter } from "uireload";
import HeroPanel from "@/components/Common/HeroPanel/HeroPanel";
import { LinkCard, SectionHeader } from "@/components/Elements";
import { formatPaise } from "@/helpers/money";
import { labelForEnumValue } from "@/constants/investments";
import CheckboxMenu from "@/components/Common/CheckboxMenu/CheckboxMenu";
import InvestmentCharts from "@/components/Investments/InvestmentCharts";
import { useChosenKinds } from "@/components/Investments/useChosenKinds";
import {
  listedKindId,
  sumOfKinds,
  useInvestmentOverview,
} from "@/components/Investments/useInvestmentOverview";
import type { InvestmentKind, OwnPageAsset } from "@/components/Investments/useInvestmentOverview";
import FilterListIcon from "uireload/icons/FilterList";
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
  OwnPageTile,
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

const listFormat = new Intl.ListFormat("en-IN", { type: "conjunction" });

const namesOf = (kinds: InvestmentKind[]) =>
  listFormat.format(kinds.map(({ label }) => label));

const InvestmentsPage = () => {
  const { byType, typesPresent, isLoading, market, assets, kinds, holdings, error } =
    useInvestmentOverview();
  const { chosen, choose, isHidden } = useChosenKinds(kinds);
  const total = sumOfKinds(chosen);
  const shownTypes = typesPresent.filter((type) => !isHidden(listedKindId(type)));
  const leftOut = kinds.length - chosen.length;

  const assetOf = (id: OwnPageAsset["id"]) => assets.find((asset) => asset.id === id);
  // The same money may be in the list by hand, from before these had their own pages.
  const doubled = [
    ...(assetOf("providentFund") && byType.has(InvestmentType.EPF) ? ["EPF"] : []),
    ...(assetOf("gold") && byType.has(InvestmentType.GOLD) ? ["gold"] : []),
  ];

  const maxInvested = Math.max(
    0,
    ...shownTypes.map((type) => byType.get(type)?.totalInvested ?? 0),
  );

  const shown = (value: string | number) => (isLoading ? "—" : value);

  return (
    <RequireAuth>
      <WorkspacePage
        title="Investments"
        subtitle="A summary of everything you have put away."
        actions={
          kinds.length > 1 && (
            <CheckboxMenu
              label="Investments to count"
              icon={<FilterListIcon />}
              options={kinds.map(({ id, label }) => ({ value: id, label }))}
              value={chosen.map(({ id }) => id)}
              onChange={choose}
              testId="investment-kinds"
            >
              {leftOut === 0 ? "All investments" : `${chosen.length} of ${kinds.length} kinds`}
            </CheckboxMenu>
          )
        }
      >
        <div className={styles.page}>
          <HeroPanel
            items={[
              { label: "Invested", value: shown(formatPaise(total.invested)) },
              { label: "Profit / Loss", value: shown(formatPaise(total.value - total.invested)) },
              { label: "Holdings", value: shown(total.count) },
              { label: "Monthly contribution", value: shown(formatPaise(total.monthly)) },
            ]}
            label="Total worth now"
            value={shown(formatPaise(total.value))}
            caption={leftOut > 0 && `Without ${namesOf(kinds.filter(({ id }) => isHidden(id)))}`}
          />

          {chosen.length > 0 ? (
            <InvestmentCharts kinds={chosen} holdings={holdings} />
          ) : (
            leftOut > 0 && (
              <p className={styles.tilesNote} role="note">
                Every kind is left out. Tick at least one in the list above.
              </p>
            )
          )}

          <section>
            <SectionHeader className={styles.sectionTitle} size="sm" title="Stocks, funds, PF and gold" />
            <div className={styles.tiles}>
              {!isHidden("stocks") && (
                <StocksTile summary={market?.stocks.summary} error={error} />
              )}
              {!isHidden("funds") && <FundsTile summary={market?.funds.summary} error={error} />}
              {(["providentFund", "gold"] as const).map(
                (kind) =>
                  !isHidden(kind) && (
                    <OwnPageTile
                      key={kind}
                      kind={kind}
                      asset={assetOf(kind)}
                      isLoading={isLoading}
                    />
                  ),
              )}
            </div>
            {doubled.length > 0 && (
              <p className={styles.tilesNote} role="note">
                You also have {doubled.join(" and ")} in the list below. If it is the same money,
                delete it there, or it counts twice.
              </p>
            )}
            <p className={styles.tilesNote}>
              Stocks, funds and gold are valued at the latest prices, and all of it is in the total
              above.{" "}
              <Link href={PATHS.PORTFOLIO}>
                Allocation, growth and capital gains
              </Link>
            </p>
          </section>

          <section>
            <SectionHeader className={styles.sectionTitle} size="sm" title="By type" />
            {isLoading ? (
              <LoadingState label="Loading investments" />
            ) : shownTypes.length === 0 && typesPresent.length > 0 ? (
              <p className={styles.tilesNote}>Left out of this page by your choice above.</p>
            ) : typesPresent.length === 0 ? (
              <EmptyState
                icon={<LineChartIcon size="1.5rem" />}
                title="No investments recorded yet."
                message="Add a fixed or recurring deposit to start tracking what you have saved."
              />
            ) : (
              <div className={styles.breakdown}>
                {shownTypes.map((type) => {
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
