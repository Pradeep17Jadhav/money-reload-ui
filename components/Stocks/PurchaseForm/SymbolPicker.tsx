"use client";

import { useEffect, useState } from "react";
import { SearchField } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { searchStockSymbols } from "@/services/finance/stocks";
import type { SymbolMatch } from "@/types/StockTypes";

type Props = {
  value: string;
  onChange: (symbol: string, match: SymbolMatch | null) => void;
  error?: string;
  disabled?: boolean;
};

const SEARCH_DELAY_MS = 300;

/**
 * Symbol box with live suggestions from `/stocks/search`. Free text is allowed, so a share the
 * search does not know can still be added by its exchange symbol.
 */
const SymbolPicker = ({ value, onChange, error, disabled = false }: Props) => {
  const { authorisedRequest } = useAuth();
  const [input, setInput] = useState(value);
  const [options, setOptions] = useState<SymbolMatch[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const term = input.trim();
    if (term.length < 2) {
      setOptions([]);
      return undefined;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      searchStockSymbols(authorisedRequest, term)
        .then((result) => {
          if (!cancelled) setOptions(result.items);
        })
        .catch(() => {
          if (!cancelled) setOptions([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, SEARCH_DELAY_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authorisedRequest, input]);

  return (
    <SearchField<SymbolMatch>
      label="Stock symbol"
      placeholder="Search a company or type e.g. RELIANCE"
      error={Boolean(error)}
      helperText={error ?? "Exchange symbol, e.g. RELIANCE or TATASTEEL"}
      allowCustomValue
      options={options}
      loading={loading}
      disabled={disabled}
      getOptionLabel={(option) => option.symbol}
      getOptionKey={(option) => `${option.exchange}:${option.symbol}`}
      renderOption={(option) => (
        <span>
          <strong>{option.symbol}</strong>&nbsp;
          <small>
            {option.exchange}
            {option.name ? ` · ${option.name}` : ""}
          </small>
        </span>
      )}
      inputValue={input}
      onInputChange={(next, reason) => {
        setInput(next);
        if (reason === "input") onChange(next.trim().toUpperCase(), null);
      }}
      onValueChange={(selected) => onChange(selected?.symbol ?? "", selected)}
    />
  );
};

export default SymbolPicker;
