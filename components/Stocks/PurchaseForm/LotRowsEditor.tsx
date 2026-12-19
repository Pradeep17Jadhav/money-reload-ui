"use client";

import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import AddIcon from "@mui/icons-material/Add";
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
              size="small"
              value={draft.date}
              disabled={disabled}
              onChange={(event) => update(index, { date: event.target.value })}
              error={Boolean(rowErrors.date)}
              helperText={rowErrors.date}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: today },
              }}
            />
            <TextField
              label="Shares"
              size="small"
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
              size="small"
              inputMode="decimal"
              value={draft.price}
              disabled={disabled}
              onChange={(event) => update(index, { price: event.target.value })}
              error={Boolean(rowErrors.price)}
              helperText={rowErrors.price}
            />
            <div className={styles.lotFlags}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={draft.isIPO}
                    disabled={disabled}
                    onChange={(event) =>
                      update(index, { isIPO: event.target.checked })
                    }
                  />
                }
                label="IPO"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={draft.isGift}
                    disabled={disabled}
                    onChange={(event) =>
                      update(index, { isGift: event.target.checked })
                    }
                  />
                }
                label="Gift"
              />
              {drafts.length > 1 ? (
                <Tooltip title="Remove purchase">
                  <IconButton
                    size="small"
                    color="error"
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
