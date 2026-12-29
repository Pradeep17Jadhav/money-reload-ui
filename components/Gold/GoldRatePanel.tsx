"use client";

import EditOutlinedIcon from "uireload/icons/EditOutlined";
import FactGrid from "@/components/Common/FactGrid/FactGrid";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import { ActionButton } from "@/components/Elements";
import { SignedMoney } from "@/components/Stocks/Figures";
import SummaryList from "@/components/Summary/SummaryList/SummaryList";
import { RATE_PURITIES } from "@/constants/gold";
import { formatPaise } from "@/helpers/money";
import { rateOfFineness } from "@/sdk/finance/gold";
import type { GoldRate } from "@/types/GoldTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "./Gold.module.css";

/** GST on gold, the same for every purity. */
const GST_PERCENT = 3;

type Props = { rate: GoldRate; onEdit: () => void };

/** Today's rate for each purity, and how it comes from the world price. */
const GoldRatePanel = ({ rate, onEdit }: Props) => {
  const { perGram, ownRate, market, dutyPercent } = rate;

  return (
    <section className={shared.panel} data-testid="gold-rate">
      <PanelHead title="Gold rate for a gram">
        <ActionButton
          size="sm"
          variant="outline"
          onClick={onEdit}
          startIcon={<EditOutlinedIcon />}
        >
          Set your rate
        </ActionButton>
      </PanelHead>
      {perGram === null ? (
        <p className={shared.muted}>
          No rate yet. Refresh the prices, or set the rate your jeweller quotes.
        </p>
      ) : (
        <FactGrid
          size="lg"
          facts={RATE_PURITIES.map(({ label, fineness }) => {
            const ofPurity = rateOfFineness(perGram, fineness);
            return {
              label,
              value: formatPaise(ofPurity),
              note: `${formatPaise(Math.round(ofPurity * (1 + GST_PERCENT / 100)))} with GST`,
            };
          })}
        />
      )}
      {ownRate !== null ? (
        <p className={shared.muted}>
          This is your own rate
          {market && `. The worked-out one is ${formatPaise(market.perGram)}`}.
        </p>
      ) : (
        market && (
          <>
            <SummaryList
              title="How the 24K rate is made up"
              entries={[
                {
                  label: "World price",
                  description: `$${market.usdPerOunce.toLocaleString("en-US")} for an ounce (31.1035 g), at ₹${market.rupeesPerUsd} for a dollar`,
                  value: <span className={styles.amount}>{formatPaise(market.beforeDuty)}</span>,
                },
                {
                  label: `Import duty, ${dutyPercent}%`,
                  description: "Basic customs duty and the agriculture cess",
                  value: <span className={styles.amount}>{formatPaise(market.perGram - market.beforeDuty)}</span>,
                },
                { label: "24K before GST", value: <span className={styles.amount}>{formatPaise(market.perGram)}</span> },
              ]}
            />
            {market.previousPerGram !== null && (
              <p className={shared.muted}>
                Since the last close:{" "}
                <SignedMoney paise={market.perGram - market.previousPerGram} /> a gram
              </p>
            )}
          </>
        )
      )}
    </section>
  );
};

export default GoldRatePanel;
