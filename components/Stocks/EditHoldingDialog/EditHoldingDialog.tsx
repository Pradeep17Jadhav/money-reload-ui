"use client";

import { useState } from "react";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import { formatPaise } from "@/helpers/money";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import LotRowsEditor from "@/components/Stocks/PurchaseForm/LotRowsEditor";
import { draftsToLots, lotToDraft } from "@/components/Stocks/PurchaseForm/lotDrafts";
import type { LotDraft, LotDraftErrors } from "@/components/Stocks/PurchaseForm/lotDrafts";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { updateStockHolding } from "@/services/finance/stocks";
import type { StockHolding } from "@/types/StockTypes";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  holding: StockHolding;
  open: boolean;
  onClose: () => void;
  onSaved: (holding: StockHolding) => void;
};

/** Edit a holding's name, notes and the full list of its purchases. */
const EditHoldingDialog = ({ holding, open, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [name, setName] = useState(holding.name ?? "");
  const [notes, setNotes] = useState(holding.notes ?? "");
  const [drafts, setDrafts] = useState<LotDraft[]>(() => holding.lots.map(lotToDraft));
  const [errors, setErrors] = useState<LotDraftErrors[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBanner(null);
    if (drafts.length === 0) {
      setBanner("Keep at least one purchase, or delete the holding instead.");
      return;
    }
    const parsed = draftsToLots(drafts);
    if ("errors" in parsed) {
      setErrors(parsed.errors);
      return;
    }
    setErrors([]);
    setBusy(true);
    try {
      const result = await updateStockHolding(authorisedRequest, holding.id, {
        name: name.trim() || null,
        notes: notes.trim() || null,
        lots: parsed.lots,
      });
      onSaved(result.holding);
    } catch (thrown) {
      setBanner(getAuthErrorCopy(thrown).banner ?? "Check the purchases and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppDialog
      open={open}
      onClose={busy ? undefined : onClose}
      busy={busy}
      testId="stock-edit-dialog"
    >
      <DialogTitle>Edit {holding.symbol}</DialogTitle>
      <DialogContent>
        <div className={formStyles.stack}>
          <DialogBanner message={banner} />
          <DialogPreview
            isApart
            icon={<TrendingUpIcon size="1.5rem" aria-hidden="true" />}
            title={name.trim() || holding.symbol}
            subtitle={`${holding.symbol} · ${holding.exchange}`}
            amount={formatPaise(holding.figures.invested)}
            facts={[
              { label: "Shares", value: holding.figures.quantity },
              { label: "Purchases", value: drafts.length },
            ]}
          />
          <TextField
            label="Company name"
            value={name}
            disabled={busy}
            onChange={(event) => setName(event.target.value)}
          />
          <LotRowsEditor drafts={drafts} errors={errors} onChange={setDrafts} disabled={busy} />
          <MoreOptions label="Notes">
            <TextField
              label="Notes"
              multiline
              minRows={2}
              value={notes}
              disabled={busy}
              onChange={(event) => setNotes(event.target.value)}
            />
          </MoreOptions>
        </div>
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={onClose} disabled={busy}>
          Cancel
        </ActionButton>
        <ActionButton variant="solid" onClick={() => void submit()} disabled={busy} loading={busy}>
          Save changes
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default EditHoldingDialog;
