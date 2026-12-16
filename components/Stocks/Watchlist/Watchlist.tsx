"use client";

import { useCallback, useEffect, useState } from "react";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import SymbolPicker from "@/components/Stocks/PurchaseForm/SymbolPicker";
import { Money, SignedMoney, SignedPercent } from "@/components/Stocks/Figures";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/Workspace";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from "@/services/finance/stocks";
import type { StockExchange, WatchlistItem } from "@/types/StockTypes";

import shared from "../Stocks.module.css";
import styles from "./Watchlist.module.css";

/** Shares the user follows without owning them, at live prices. */
const Watchlist = () => {
  const { authorisedRequest } = useAuth();
  const [items, setItems] = useState<WatchlistItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [symbol, setSymbol] = useState("");
  const [choice, setChoice] = useState<{
    symbol: string;
    exchange: StockExchange;
    name: string | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await getWatchlist(authorisedRequest);
      setItems(result.items);
      setError(null);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
      setItems((current) => current ?? []);
    }
  }, [authorisedRequest]);

  useEffect(() => {
    void load();
  }, [load]);

  const add = async () => {
    const target = choice ?? {
      symbol: symbol.trim().toUpperCase(),
      exchange: "NSE" as const,
      name: null,
    };
    if (!target.symbol) return;
    setBusy(true);
    try {
      const result = await addToWatchlist(authorisedRequest, target);
      setItems(result.items);
      setSymbol("");
      setChoice(null);
      setError(null);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: WatchlistItem) => {
    setItems(
      (current) => current?.filter((entry) => entry.id !== item.id) ?? null,
    );
    try {
      await removeFromWatchlist(authorisedRequest, item.id);
    } catch (thrown) {
      setError(getAuthErrorCopy(thrown).banner);
      void load();
    }
  };

  return (
    <section className={shared.panel} data-testid="stocks-watchlist">
      <div className={shared.panelHead}>
        <h2 className={shared.panelTitle}>Watchlist</h2>
        <p className={shared.panelHint}>Shares you follow but do not hold</p>
      </div>
      <div className={styles.addRow}>
        <div className={styles.picker}>
          <SymbolPicker
            value={symbol}
            disabled={busy}
            onChange={(next, match) => {
              setSymbol(next);
              setChoice(
                match
                  ? {
                      symbol: match.symbol,
                      exchange: match.exchange,
                      name: match.name,
                    }
                  : null,
              );
            }}
          />
        </div>
        <button
          type="button"
          className={shared.primaryButton}
          disabled={busy || symbol.trim() === ""}
          onClick={() => void add()}
        >
          {busy ? "Adding…" : "Watch"}
        </button>
      </div>
      {error ? <ErrorBanner>{error}</ErrorBanner> : null}
      {items === null ? (
        <LoadingState label="Loading watchlist" />
      ) : items.length === 0 ? (
        <EmptyState
          title="Nothing on your watchlist."
          message="Search for a share above to follow its price."
          testId="watchlist-empty"
        />
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.row}>
              <span className={styles.name}>
                <span className={shared.symbol}>{item.symbol}</span>
                <span className={shared.exchangeTag}>{item.exchange}</span>
                {item.name ? (
                  <span className={shared.subName}>{item.name}</span>
                ) : null}
              </span>
              {item.quote ? (
                <>
                  <span className={styles.price}>
                    <Money paise={item.quote.lastPrice} />
                  </span>
                  <span className={styles.change}>
                    <SignedMoney paise={item.quote.change} />{" "}
                    <SignedPercent value={item.quote.changePercent} />
                  </span>
                  <span className={styles.range}>
                    52W{" "}
                    {item.quote.yearLow !== null &&
                    item.quote.yearHigh !== null ? (
                      <>
                        <Money paise={item.quote.yearLow} /> –{" "}
                        <Money paise={item.quote.yearHigh} />
                      </>
                    ) : (
                      "-"
                    )}
                  </span>
                </>
              ) : (
                <span className={shared.muted}>No price</span>
              )}
              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove ${item.symbol} from the watchlist`}
                onClick={() => void remove(item)}
              >
                <DeleteOutlineOutlinedIcon fontSize="small" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default Watchlist;
