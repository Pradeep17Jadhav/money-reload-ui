"use client";

import { useState } from "react";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  FilePicker,
  RadioGroup,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise } from "@/helpers/money";
import { readXlsxRows } from "@/helpers/xlsx";
import { parseHoldingsCsv, parseHoldingsRows } from "@/sdk/finance/stocks";
import type { ParsedImport } from "@/sdk/finance/stocks";
import { importStockHoldings } from "@/services/finance/stocks";
import type { StockImportResult } from "@/types/StockTypes";

import shared from "../Stocks.module.css";
import styles from "./ImportDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  onImported: (result: StockImportResult) => void;
};

/**
 * Import a broker holdings export. The file is read in the browser; only the parsed rows
 * (symbol, shares, average price) are sent to the server.
 */
const ImportDialog = ({ open, onClose, onImported }: Props) => {
  const { authorisedRequest } = useAuth();
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedImport | null>(null);
  const [mode, setMode] = useState<"replace" | "append">("replace");
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setFileName(null);
    setParsed(null);
    setBanner(null);
  };

  const close = () => {
    if (busy) return;
    reset();
    onClose();
  };

  const readFile = async (file: File | undefined) => {
    reset();
    if (!file) return;
    setFileName(file.name);
    let result: ParsedImport;
    if (/\.xlsx$/i.test(file.name)) {
      try {
        result = parseHoldingsRows(await readXlsxRows(await file.arrayBuffer()));
      } catch (thrown) {
        setBanner(thrown instanceof Error ? thrown.message : "This Excel file could not be read.");
        return;
      }
    } else if (/\.csv$/i.test(file.name)) {
      result = parseHoldingsCsv(await file.text());
    } else {
      setBanner("Choose the holdings file as Excel (.xlsx) or CSV.");
      return;
    }
    setParsed(result);
    if (!result.recognised) {
      setBanner("This file has no Symbol, Quantity and Average Price columns.");
    } else if (result.rows.length === 0) {
      setBanner("There are no holdings in this file to import.");
    }
  };

  const submit = async () => {
    if (!parsed || parsed.rows.length === 0) return;
    setBusy(true);
    setBanner(null);
    try {
      const result = await importStockHoldings(authorisedRequest, parsed.rows, mode);
      reset();
      onImported(result);
    } catch (thrown) {
      setBanner(
        getAuthErrorCopy(thrown).banner ?? "Some rows could not be imported. Check the file.",
      );
    } finally {
      setBusy(false);
    }
  };

  const rows = parsed?.rows ?? [];

  return (
    <AppDialog open={open} onClose={close} busy={busy} testId="stock-import-dialog">
      <DialogTitle>Import holdings</DialogTitle>
      <DialogContent>
        <div className={styles.body}>
          <ol className={styles.steps}>
            <li>
              Open Zerodha Console → Portfolio → Holdings (or Kite → Holdings) and download the
              holdings as <strong>Excel (.xlsx)</strong> or <strong>CSV</strong>.
            </li>
            <li>Choose that file below and check the preview.</li>
            <li>
              Each share is recorded as one purchase at its average price, dated today: the export
              does not say when you bought.
            </li>
          </ol>
          <FilePicker
            accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            disabled={busy}
            fileName={fileName}
            hint="Excel (.xlsx) or CSV"
            onPick={(file) => void readFile(file)}
            prompt="Choose holdings file"
            testId="stock-import-file"
          />
          <DialogBanner message={banner} />
          {rows.length > 0 ? (
            <>
              <DialogPreview
                testId="stock-import-count"
                icon={<TrendingUpIcon size="1.5rem" aria-hidden="true" />}
                title={`${rows.length} holding${rows.length === 1 ? "" : "s"} found`}
                subtitle={
                  parsed && parsed.skippedLines.length > 0
                    ? `Skipped line${parsed.skippedLines.length === 1 ? "" : "s"} ${parsed.skippedLines.join(", ")}`
                    : fileName
                }
                amount={formatPaise(
                  Math.round(rows.reduce((sum, row) => sum + row.quantity * row.price, 0)),
                )}
              />
              <ul className={styles.preview}>
                {rows.slice(0, 50).map((row) => (
                  <li key={`${row.exchange ?? "NSE"}:${row.symbol}`}>
                    <span className={shared.symbol}>{row.symbol}</span>
                    <span className={shared.figure}>
                      {row.quantity} × {formatPaise(row.price)}
                    </span>
                  </li>
                ))}
              </ul>
              <RadioGroup
                aria-label="What to do with the imported purchases"
                value={mode}
                onValueChange={(value) => setMode(value as "replace" | "append")}
                options={[
                  {
                    value: "replace",
                    label:
                      "Replace the purchases of each imported share (re-importing will not double them)",
                  },
                  { value: "append", label: "Add as new purchases" },
                ]}
              />
            </>
          ) : null}
        </div>
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={close} disabled={busy}>
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => void submit()}
          disabled={busy || rows.length === 0}
          loading={busy}
        >
          {`Import ${rows.length || ""} holding${rows.length === 1 ? "" : "s"}`}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default ImportDialog;
