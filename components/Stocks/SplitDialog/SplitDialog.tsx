"use client";

import { useState } from "react";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import { FormStack } from "@/components/Workspace";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { splitStockHolding } from "@/services/finance/stocks";
import type { StockHolding } from "@/types/StockTypes";

import shared from "../Stocks.module.css";

type Props = {
  holding: StockHolding;
  open: boolean;
  onClose: () => void;
  onSplit: (holding: StockHolding) => void;
};

const parseRatioPart = (value: string) => {
  const number = Number(value.trim());
  return Number.isInteger(number) && number >= 1 && number <= 1000
    ? number
    : null;
};

/**
 * Apply a split or bonus to every purchase. A 1:5 split (or 1:4 bonus = 1:5) multiplies the
 * shares by five; what was invested stays the same, so the price per share falls.
 */
const SplitDialog = ({ holding, open, onClose, onSplit }: Props) => {
  const { authorisedRequest } = useAuth();
  const [from, setFrom] = useState("1");
  const [to, setTo] = useState("2");
  const [allExchanges, setAllExchanges] = useState(false);
  const otherExchange = holding.exchange === "NSE" ? "BSE" : "NSE";
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fromValue = parseRatioPart(from);
  const toValue = parseRatioPart(to);
  const valid = fromValue !== null && toValue !== null && fromValue !== toValue;
  const preview =
    valid && fromValue !== null && toValue !== null
      ? (holding.figures.quantity * toValue) / fromValue
      : null;

  const submit = async () => {
    if (!valid || fromValue === null || toValue === null) return;
    setBusy(true);
    setBanner(null);
    try {
      const result = await splitStockHolding(authorisedRequest, holding.id, {
        from: fromValue,
        to: toValue,
        allExchanges,
      });
      onSplit(result.holding);
    } catch (thrown) {
      setBanner(
        getAuthErrorCopy(thrown).banner ?? "Check the ratio and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppDialog
      open={open}
      onClose={busy ? undefined : onClose}
      busy={busy}
      size="xs"
      testId="stock-split-dialog"
    >
      <DialogTitle>Split or bonus for {holding.symbol}</DialogTitle>
      <DialogContent>
        <FormStack>
          <DialogBanner message={banner} />
          <p className={shared.muted}>
            Enter the ratio as old : new shares. A 1:2 split or a 1:1 bonus is 1
            : 2; a 5:1 consolidation is 5 : 1. Your invested amount does not
            change.
          </p>
          <div className={shared.toolbar}>
            <TextField
              label="Old shares"
              size="small"
              inputMode="numeric"
              value={from}
              disabled={busy}
              onChange={(event) => setFrom(event.target.value)}
              error={fromValue === null}
            />
            <TextField
              label="New shares"
              size="small"
              inputMode="numeric"
              value={to}
              disabled={busy}
              onChange={(event) => setTo(event.target.value)}
              error={toValue === null}
            />
          </div>
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={allExchanges}
                disabled={busy}
                onChange={(event) => setAllExchanges(event.target.checked)}
              />
            }
            label={`Also split ${holding.symbol} on ${otherExchange}, if you hold it there`}
          />
          <p data-testid="split-preview">
            {preview === null
              ? "Enter two different whole numbers."
              : `${holding.figures.quantity} shares become ${Number.isInteger(preview) ? preview : preview.toFixed(2)}.`}
          </p>
        </FormStack>
      </DialogContent>
      <div className={shared.actions}>
        <button
          type="button"
          className={shared.secondaryButton}
          onClick={onClose}
          disabled={busy}
        >
          Cancel
        </button>
        <button
          type="button"
          className={shared.primaryButton}
          disabled={busy || !valid}
          onClick={() => void submit()}
        >
          {busy ? "Applying…" : "Apply"}
        </button>
      </div>
    </AppDialog>
  );
};

export default SplitDialog;
