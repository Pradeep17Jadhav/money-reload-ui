"use client";

import CloseIcon from "uireload/icons/Close";
import { ActionButton, IconButton, SelectField, TextField } from "@/components/Elements";
import { ALERT_UNIT_OPTIONS, MAX_ALERTS, MAX_ALERT_VALUE, draftOf } from "./dueAlerts";
import type { AlertDraft } from "./dueAlerts";

import styles from "./DueDialogs.module.css";

type Props = {
  value: AlertDraft[];
  onChange: (value: AlertDraft[]) => void;
  errors: Record<number, string>;
  /** The time it is due at. Without one the alerts count from the morning. */
  hasTime: boolean;
  disabled?: boolean;
};

/** Up to five Telegram alerts, each some hours, days or weeks before. */
const AlertsField = ({ value, onChange, errors, hasTime, disabled }: Props) => {
  const change = (key: number, patch: Partial<AlertDraft>) =>
    onChange(value.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)));

  return (
    <div
      className={styles.alerts}
      role="group"
      aria-label="Telegram alerts"
      data-testid="alerts-field"
    >
      <div className={styles.alertsNow}>
        <span className={styles.colorsLabel}>
          Telegram alerts ({value.length} of {MAX_ALERTS})
        </span>
        {value.length < MAX_ALERTS && (
          <ActionButton
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => onChange([...value, draftOf({ value: 1, unit: "days" })])}
          >
            Add alert
          </ActionButton>
        )}
      </div>
      {value.map((draft, index) => (
        <div key={draft.key} className={styles.alert} data-testid="alert-row">
          {draft.unit !== "at" && (
            <TextField
              fullWidth
              type="number"
              label="Number"
              value={draft.value}
              onChange={(event) => change(draft.key, { value: event.target.value })}
              error={!!errors[draft.key]}
              disabled={disabled}
              min={1}
              max={MAX_ALERT_VALUE[draft.unit]}
              step="1"
            />
          )}
          <div className={draft.unit === "at" ? styles.wide : undefined}>
            <SelectField
              fullWidth
              label={`Alert ${index + 1}`}
              value={draft.unit}
              onValueChange={(unit) => change(draft.key, { unit: unit as AlertDraft["unit"] })}
              options={ALERT_UNIT_OPTIONS}
              disabled={disabled}
            />
          </div>
          <IconButton
            aria-label={`Remove alert ${index + 1}`}
            disabled={disabled}
            onClick={() => onChange(value.filter(({ key }) => key !== draft.key))}
          >
            <CloseIcon size="1.2rem" />
          </IconButton>
          {errors[draft.key] && (
            <p className={styles.alertError} role="alert">
              {errors[draft.key]}
            </p>
          )}
        </div>
      ))}
      {!hasTime && value.length > 0 && (
        <p className={styles.hint}>There is no time set, so alerts count back from 9:00 AM.</p>
      )}
    </div>
  );
};

export default AlertsField;
