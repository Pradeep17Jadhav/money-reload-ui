"use client";

import Tooltip from "@mui/material/Tooltip";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import AddIcon from "@mui/icons-material/Add";
import { Checkbox, IconButton, TextField } from "@/components/Elements";
import { todayAsDateOnly } from "@/helpers/dates";
import { emptyLotDraft } from "./lotDrafts";
import type { LotDraft, LotDraftErrors } from "./lotDrafts";

import styles from "./PurchaseForm.module.css";

type Props = {
  drafts: LotDraft[];
  errors: LotDraftErrors[];
  onChange: (drafts: LotDraft[]) => void;
  disabled?: boolean;
};

/** Editable purchase rows: date, shares, price per share, gift and IPO flags. */
const LotRowsEditor = ({
  drafts,
  errors,
  onChange,
  disabled = false,
}: Props) => {
  const update = (index: number, patch: Partial<LotDraft>) =>
    onChange(
      drafts.map((draft, i) => (i === index ? { ...draft, ...patch } : draft)),
    );
  const remove = (index: number) =>
    onChange(drafts.filter((_, i) => i !== index));
  const today = todayAsDateOnly();

  return (
    <div className={styles.lots}>
      {drafts.map((draft, index) => {
        const rowErrors = errors[index] ?? {};
        return (
          <fieldset
            key={draft.key}
            className={styles.lotRow}
            data-testid="lot-row"
          >
            <legend className={styles.lotLegend}>Purchase {index + 1}</legend>
            <TextField
              label="Date"
              type="date"
              value={draft.date}
              disabled={disabled}
              onChange={(event) => update(index, { date: event.target.value })}
              error={Boolean(rowErrors.date)}
              helperText={rowErrors.date}
              max={today}
            />
            <TextField
              label="Shares"
              inputMode="numeric"
              value={draft.quantity}
              disabled={disabled}
              onChange={(event) =>
                update(index, { quantity: event.target.value })
              }
              error={Boolean(rowErrors.quantity)}
              helperText={rowErrors.quantity}
            />
            <TextField
              label="Price per share (₹)"
              inputMode="decimal"
              value={draft.price}
              disabled={disabled}
              onChange={(event) => update(index, { price: event.target.value })}
              error={Boolean(rowErrors.price)}
              helperText={rowErrors.price}
            />
            <div className={styles.lotFlags}>
              <Checkbox
                checked={draft.isIPO}
                disabled={disabled}
                onCheckedChange={(isIPO) => update(index, { isIPO })}
                label="IPO"
              />
              <Checkbox
                checked={draft.isGift}
                disabled={disabled}
                onCheckedChange={(isGift) => update(index, { isGift })}
                label="Gift"
              />
              {drafts.length > 1 ? (
                <Tooltip title="Remove purchase">
                  <IconButton
                    size="sm"
                    tone="danger"
                    disabled={disabled}
                    aria-label={`Remove purchase ${index + 1}`}
                    onClick={() => remove(index)}
                  >
                    <DeleteOutlineOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              ) : null}
            </div>
          </fieldset>
        );
      })}
      <button
        type="button"
        className={styles.addLot}
        disabled={disabled}
        onClick={() => onChange([...drafts, emptyLotDraft()])}
      >
        <AddIcon fontSize="small" /> Add another purchase
      </button>
    </div>
  );
};

export default LotRowsEditor;
