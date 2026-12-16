"use client";

import { useState } from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import { FormStack } from "@/components/Workspace";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { addStockPurchase } from "@/services/finance/stocks";
import type { StockExchange, StockHolding } from "@/types/StockTypes";
import LotRowsEditor from "./LotRowsEditor";
import SymbolPicker from "./SymbolPicker";
import { draftsToLots, emptyLotDraft } from "./lotDrafts";
import type { LotDraft, LotDraftErrors } from "./lotDrafts";

import dialogStyles from "../Stocks.module.css";
import styles from "./PurchaseForm.module.css";

type Props = {
  onSaved: (holding: StockHolding, created: boolean) => void;
  onCancel?: () => void;
};

/**
 * Record one or more purchases of a share. Buying a share already in the portfolio adds the
 * purchases to that holding, which the server reports back as `created: false`.
 */
const PurchaseForm = ({ onSaved, onCancel }: Props) => {
  const { authorisedRequest } = useAuth();
  const [symbol, setSymbol] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [exchange, setExchange] = useState<StockExchange>("NSE");
  const [drafts, setDrafts] = useState<LotDraft[]>(() => [emptyLotDraft()]);
  const [lotErrors, setLotErrors] = useState<LotDraftErrors[]>([]);
  const [symbolError, setSymbolError] = useState<string | undefined>();
  const [banner, setBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setBanner(null);
    const parsed = draftsToLots(drafts);
    const missingSymbol = symbol.trim() === "";
    setSymbolError(
      missingSymbol ? "Pick or type the stock symbol." : undefined,
    );
    setLotErrors("errors" in parsed ? parsed.errors : []);
    if (missingSymbol || "errors" in parsed) return;

    setSaving(true);
    try {
      const result = await addStockPurchase(authorisedRequest, {
        symbol: symbol.trim(),
        exchange,
        name,
        lots: parsed.lots,
      });
      onSaved(result.holding, result.created);
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      if (copy.fields["symbol"]) setSymbolError(copy.fields["symbol"]);
      setBanner(
        copy.banner ??
          (copy.fields["symbol"] ? null : "Check the purchases and try again."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      data-testid="purchase-form"
    >
      <DialogBanner message={banner} />
      <FormStack>
        <div className={styles.symbolRow}>
          <SymbolPicker
            value={symbol}
            disabled={saving}
            error={symbolError}
            onChange={(next, match) => {
              setSymbol(next);
              setName(match?.name ?? null);
              if (match) setExchange(match.exchange);
            }}
          />
          <TextField
            select
            label="Exchange"
            size="small"
            value={exchange}
            disabled={saving}
            onChange={(event) =>
              setExchange(event.target.value as StockExchange)
            }
          >
            <MenuItem value="NSE">NSE</MenuItem>
            <MenuItem value="BSE">BSE</MenuItem>
          </TextField>
        </div>
        <LotRowsEditor
          drafts={drafts}
          errors={lotErrors}
          onChange={setDrafts}
          disabled={saving}
        />
      </FormStack>
      <div className={dialogStyles.actions}>
        {onCancel ? (
          <button
            type="button"
            className={dialogStyles.secondaryButton}
            onClick={onCancel}
          >
            Cancel
          </button>
        ) : null}
        <button
          type="submit"
          className={dialogStyles.primaryButton}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save purchase"}
        </button>
      </div>
    </form>
  );
};

export default PurchaseForm;
