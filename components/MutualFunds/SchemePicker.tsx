"use client";

import { useEffect, useState } from "react";
import { SearchField } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { formatNav } from "@/sdk/finance/mutualFunds";
import { searchSchemes } from "@/services/finance/mutualFunds";
import type { SchemeMatch } from "@/types/MutualFundTypes";

type Props = {
  value: SchemeMatch | null;
  onChange: (scheme: SchemeMatch | null) => void;
  error?: string;
  disabled?: boolean;
};

const SEARCH_DELAY_MS = 300;

/** Search every scheme AMFI publishes by name or code; direct growth plans come first. */
const SchemePicker = ({ value, onChange, error, disabled = false }: Props) => {
  const { authorisedRequest } = useAuth();
  const [input, setInput] = useState("");
  const [options, setOptions] = useState<SchemeMatch[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const term = input.trim();
    if (term.length < 3 || (value && term === value.name)) {
      setOptions([]);
      return undefined;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      searchSchemes(authorisedRequest, term)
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
  }, [authorisedRequest, input, value]);

  return (
    <SearchField<SchemeMatch>
      label="Mutual fund"
      placeholder="Search by fund name or AMFI scheme code"
      error={Boolean(error)}
      helperText={
        error ?? "Pick the exact plan: Direct or Regular, Growth or IDCW"
      }
      options={
        value && !options.includes(value) ? [value, ...options] : options
      }
      value={value}
      loading={loading}
      disabled={disabled}
      getOptionLabel={(option) => option.name}
      getOptionKey={(option) => String(option.schemeCode)}
      noOptionsText={
        input.trim().length < 3 ? "Type at least 3 letters" : "No fund found"
      }
      renderOption={(option) => (
        <span>
          <strong>{option.name}</strong>
          <br />
          <small>
            {option.amc ?? "Fund"} · {option.category ?? "Uncategorised"} · NAV{" "}
            {formatNav(option.nav)} · code {option.schemeCode}
          </small>
        </span>
      )}
      inputValue={input}
      onInputChange={setInput}
      onValueChange={onChange}
    />
  );
};

export default SchemePicker;
