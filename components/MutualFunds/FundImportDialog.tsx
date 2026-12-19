"use client";

import { useState } from "react";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise } from "@/helpers/money";
import { readXlsxRows } from "@/helpers/xlsx";
import {
  formatUnits,
  parseFundHoldingsCsv,
  parseFundHoldingsRows,
} from "@/sdk/finance/mutualFunds";
import type { ParsedFundImport } from "@/sdk/finance/mutualFunds";
import { importFundHoldings } from "@/services/finance/mutualFunds";
import type { FundImportResult } from "@/types/MutualFundTypes";

import shared from "@/components/Stocks/Stocks.module.css";
import styles from "@/components/Stocks/ImportDialog/ImportDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  onImported: (result: FundImportResult) => void;
};

/**
 * Import a mutual fund holdings file (Zerodha Coin, a CAMS/KFintech summary, or any table with
 * ISIN or scheme code, units and cost). The file is read in the browser; only the rows are sent.
 */
const FundImportDialog = ({ open, onClose, onImported }: Props) => {
  const { authorisedRequest } = useAuth();
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedFundImport | null>(null);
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
    let result: ParsedFundImport;
    if (/\.xlsx$/i.test(file.name)) {
      try {
        result = parseFundHoldingsRows(
          await readXlsxRows(await file.arrayBuffer()),
        );
      } catch (thrown) {
        setBanner(
          thrown instanceof Error
            ? thrown.message
            : "This Excel file could not be read.",
        );
        return;
      }
    } else if (/\.csv$/i.test(file.name)) {
      result = parseFundHoldingsCsv(await file.text());
    } else {
      setBanner("Choose the holdings file as Excel (.xlsx) or CSV.");
      return;
    }
    setParsed(result);
    if (!result.recognised) {
      setBanner(
        "This file needs ISIN (or scheme code), units and invested amount (or average NAV) columns.",
      );
    } else if (result.rows.length === 0) {
      setBanner("There are no holdings in this file to import.");
    }
  };

  const submit = async () => {
    if (!parsed || parsed.rows.length === 0) return;
    setBusy(true);
    setBanner(null);
    try {
      const result = await importFundHoldings(
        authorisedRequest,
        parsed.rows,
        mode,
      );
      reset();
      onImported(result);
    } catch (thrown) {
      setBanner(
        getAuthErrorCopy(thrown).banner ??
          "Some rows could not be imported. Check the file.",
      );
    } finally {
      setBusy(false);
    }
  };

  const rows = parsed?.rows ?? [];

  return (
    <AppDialog
      open={open}
      onClose={close}
      busy={busy}
      testId="fund-import-dialog"
    >
      <DialogTitle>Import mutual funds</DialogTitle>
      <DialogContent>
        <div className={styles.body}>
          <ol className={styles.steps}>
            <li>
              Download your fund holdings: Zerodha Console → Portfolio →
              Holdings → Mutual funds, or the summary from a CAMS/KFintech
              statement, as <strong>Excel (.xlsx)</strong> or{" "}
              <strong>CSV</strong>.
            </li>
            <li>
              Choose the file and check the preview. Funds are matched by ISIN.
            </li>
            <li>
              Each fund is recorded as one purchase of its units at its total
              cost, dated today: edit the date on the fund page for accurate
              XIRR and tax.
            </li>
          </ol>
          <label className={styles.fileLabel}>
            <input
              type="file"
              accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className={styles.fileInput}
              disabled={busy}
              onChange={(event) => void readFile(event.target.files?.[0])}
              data-testid="fund-import-file"
            />
            <span className={shared.secondaryButton}>
              {fileName ? `Change file (${fileName})` : "Choose holdings file"}
            </span>
          </label>
          <DialogBanner message={banner} />
          {rows.length > 0 ? (
            <>
              <p className={shared.muted} data-testid="fund-import-count">
                {rows.length} fund{rows.length === 1 ? "" : "s"} found
                {parsed && parsed.skippedLines.length > 0
                  ? ` · skipped line${parsed.skippedLines.length === 1 ? "" : "s"} ${parsed.skippedLines.join(", ")}`
                  : ""}
              </p>
              <ul className={styles.preview}>
                {rows.slice(0, 50).map((row, index) => (
                  <li key={`${row.isin ?? row.schemeCode ?? ""}-${index}`}>
                    <span className={shared.symbol}>
                      {row.isin ?? row.schemeCode}
                    </span>
                    <span className={shared.figure}>
                      {formatUnits(row.units)} units · {formatPaise(row.amount)}
                    </span>
                  </li>
                ))}
              </ul>
              <RadioGroup
                value={mode}
                onChange={(event) =>
                  setMode(event.target.value as "replace" | "append")
                }
              >
                <FormControlLabel
                  value="replace"
                  control={<Radio size="small" />}
                  label="Replace the purchases of each imported fund (re-importing will not double them)"
                />
                <FormControlLabel
                  value="append"
                  control={<Radio size="small" />}
                  label="Add as new purchases"
                />
              </RadioGroup>
            </>
          ) : null}
        </div>
      </DialogContent>
      <div className={shared.actions}>
        <button
          type="button"
          className={shared.secondaryButton}
          onClick={close}
          disabled={busy}
        >
          Cancel
        </button>
        <button
          type="button"
          className={shared.primaryButton}
          disabled={busy || rows.length === 0}
          onClick={() => void submit()}
        >
          {busy
            ? "Importing…"
            : `Import ${rows.length || ""} fund${rows.length === 1 ? "" : "s"}`}
        </button>
      </div>
    </AppDialog>
  );
};

export default FundImportDialog;
