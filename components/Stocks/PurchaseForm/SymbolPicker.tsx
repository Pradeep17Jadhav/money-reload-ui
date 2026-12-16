"use client";

import { useEffect, useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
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
    <Autocomplete<SymbolMatch, false, false, true>
      freeSolo
      options={options}
      loading={loading}
      disabled={disabled}
      filterOptions={(items) => items}
      getOptionLabel={(option) =>
        typeof option === "string" ? option : option.symbol
      }
      isOptionEqualToValue={(option, other) =>
        option.symbol === other.symbol && option.exchange === other.exchange
      }
      renderOption={(props, option) => {
        const { key: _labelKey, ...rest } = props as typeof props & {
          key: string;
        };
        return (
          <li key={`${option.exchange}:${option.symbol}`} {...rest}>
            <strong>{option.symbol}</strong>&nbsp;
            <small>
              {option.exchange}
              {option.name ? ` · ${option.name}` : ""}
            </small>
          </li>
        );
      }}
      inputValue={input}
      onInputChange={(_, next, reason) => {
        setInput(next);
        if (reason === "input") onChange(next.trim().toUpperCase(), null);
      }}
      onChange={(_, selected) => {
        if (selected === null) {
          onChange("", null);
        } else if (typeof selected === "string") {
          onChange(selected.trim().toUpperCase(), null);
        } else {
          setInput(selected.symbol);
          onChange(selected.symbol, selected);
        }
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Stock symbol"
          placeholder="Search a company or type e.g. RELIANCE"
          size="small"
          error={Boolean(error)}
          helperText={error ?? "Exchange symbol, e.g. RELIANCE or TATASTEEL"}
        />
      )}
    />
  );
};

export default SymbolPicker;
