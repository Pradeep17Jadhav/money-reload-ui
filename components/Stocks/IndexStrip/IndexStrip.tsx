import classnames from "classnames";
import type { MarketIndex } from "@/types/StockTypes";
import { SignedPercent, toneOf } from "@/components/Stocks/Figures";

import styles from "./IndexStrip.module.css";

type Props = {
  indices: MarketIndex[];
};

const formatLevel = (hundredths: number) =>
  (hundredths / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/** Index tiles (NIFTY 50, SENSEX…): level and today's move. Renders nothing without data. */
const IndexStrip = ({ indices }: Props) => {
  if (indices.length === 0) return null;
  return (
    <ul
      className={styles.strip}
      aria-label="Market indices"
      data-testid="index-strip"
    >
      {indices.map((index) => (
        <li
          key={index.symbol}
          className={classnames(styles.tile, styles[toneOf(index.change)])}
        >
          <span className={styles.name}>{index.symbol}</span>
          <span className={styles.level}>{formatLevel(index.lastPrice)}</span>
          <span className={styles.change}>
            {index.change === null
              ? ""
              : `${index.change > 0 ? "+" : ""}${formatLevel(index.change)} `}
            <SignedPercent value={index.changePercent} />
          </span>
        </li>
      ))}
    </ul>
  );
};

export default IndexStrip;
