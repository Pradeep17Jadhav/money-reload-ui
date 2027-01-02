import { useCallback, useMemo } from "react";
import type { ComponentProps } from "react";
import { Checkbox, DateField, SelectField, TextField } from "@/components/Elements";
import TagField from "@/components/Common/TagField/TagField";
import classnames from "classnames";
import CurrencyRupeeIcon from "uireload/icons/CurrencyRupee";
import type { FieldConfig, FormValues } from "@/types/RecordFormTypes";
import { isFieldEnabled, withOptions } from "@/helpers/recordForm";

import styles from "./Field.module.css";

export type FieldProps = {
  field: FieldConfig;
  value: string | boolean;
  error?: string;
  hint?: string;
  /** True while the field this one depends on is still empty. */
  disabled?: boolean;
  onChange: (name: string, value: string | boolean) => void;
  onBlur?: (name: string) => void;
};

/** Controls that want the full width of the dialog rather than half a row. */
const isWide = (field: FieldConfig): boolean =>
  field.kind === "text" && field.multiline === true;

const messageClassName = (error?: string) =>
  classnames(styles.message, { [styles.errorMessage]: !!error });

/** What the browser is told about the typed value, so it offers the right keyboard and steps. */
const inputAttributes = (
  field: FieldConfig,
): ComponentProps<typeof TextField> => {
  switch (field.kind) {
    case "money":
      return { type: "number" };
    case "percent":
      return { type: "number", step: "0.01", min: 0 };
    case "number":
      return { type: "number", step: "1", min: field.min ?? 0 };
    case "text":
      return {
        type: "text",
        maxLength: field.maxLength,
        inputMode: field.inputMode,
      };
    default:
      return {};
  }
};

/**
 * Renders one configured field. Each kind maps to the control that matches how
 * the API stores the value: money is typed in rupees but sent in paise, a
 * percentage never goes through the money path, and a date is a date-only
 * calendar date rather than a timestamp.
 */
const Field = ({ field, value, error, hint, disabled = false, onChange, onBlur }: FieldProps) => {
  const handleValue = useCallback(
    (next: string | boolean) => {
      onChange(field.name, next);
    },
    [field.name, onChange]
  );

  const handleBlur = useCallback(() => {
    onBlur?.(field.name);
  }, [field.name, onBlur]);

  const stringValue = typeof value === "string" ? value : "";

  /**
   * A required field is marked with an asterisk; an optional one says nothing.
   *
   * The marker replaced a "(optional)" suffix on everything else, which said the same thing
   * about far more fields than it helped: on a form where most controls are optional, the word
   * repeated down the page and made the handful that *are* required the ones you had to look
   * for. A single mark on the few that demand something reads the other way round.
   *
   * `required` is absent on a switch, which is neither optional nor required in the same sense
   * — so it carries no mark.
   */
  const label =
    "required" in field && field.required ? `${field.label} *` : field.label;

  /**
   * Errors only. A blank space otherwise, because the field reserves the helper row's height whether
   * or not it has text — so returning `undefined` would leave every field without an error
   * sitting a row shorter than its neighbours, and the whole form would shuffle the first time
   * a message appeared.
   */
  const helperText = error || hint || " ";

  if (field.kind === "switch") {
    return (
      <Checkbox
        id={`field-${field.name}`}
        checked={value === true}
        onCheckedChange={handleValue}
        onBlur={handleBlur}
        disabled={disabled}
        data-testid={`field-${field.name}`}
        label={<span className={styles.switchLabel}>{field.label}</span>}
        className={styles.switchRow}
      />
    );
  }

  if (field.kind === "tag") {
    return (
      <TagField
        value={stringValue}
        onChange={handleValue}
        onBlur={handleBlur}
        label={field.required ? "Choose a tag *" : "Choose a tag"}
        disabled={disabled}
        clearable={field.clearable}
        error={error}
        testId={`field-${field.name}`}
      />
    );
  }

  const shared = {
    id: `field-${field.name}`,
    "data-testid": `field-${field.name}`,
    label,
    fullWidth: true,
    value: stringValue,
    onBlur: handleBlur,
    disabled,
    error: !!error,
    helperText: (
      <span className={messageClassName(error)} data-empty-message={!(error || hint) || undefined}>
        {helperText}
      </span>
    ),
  };

  if (field.kind === "date") {
    return <DateField {...shared} onValueChange={handleValue} />;
  }

  if (field.kind === "select") {
    const { optionIcon } = field;

    return (
      <SelectField
        {...shared}
        onValueChange={handleValue}
        clearable={field.clearable && stringValue !== ""}
        options={field.options.map((option) => ({
          value: option.value,
          textValue: option.label,
          label: optionIcon ? (
            <span className={styles.optionWithIcon}>
              {optionIcon(option.value)}
              <span>{option.label}</span>
            </span>
          ) : (
            option.label
          ),
        }))}
      />
    );
  }

  const isMultiline = isWide(field);

  return (
    <TextField
      {...shared}
      {...inputAttributes(field)}
      multiline={isMultiline}
      minRows={isMultiline ? 3 : undefined}
      onChange={(event) => handleValue(event.target.value)}
      startAdornment={
        field.kind === "money" ? (
          <CurrencyRupeeIcon size="1.25rem" />
        ) : field.kind === "text" ? (
          field.prefix
        ) : undefined
      }
    />
  );
};

/** The longest label that fits in half of a phone. */
const MAX_SHORT_LABEL = 16;

/** A date, a figure or a short choice, which has room beside another one on a phone. */
const isShort = (field: FieldConfig): boolean =>
  // What a list of the user's own records is called can be long.
  !["text", "switch", "tag"].includes(field.kind) &&
  !field.name.endsWith("Id") &&
  field.label.length <= MAX_SHORT_LABEL;

/** Splits fields into rows of two, leaving wide controls on a row of their own. */
const toRows = (fields: FieldConfig[]): FieldConfig[][] => {
  const rows: FieldConfig[][] = [];

  for (const field of fields) {
    const current = rows[rows.length - 1];
    const previous = current?.[current.length - 1];
    const sameGroup = !!field.rowGroup && !!previous?.rowGroup && field.rowGroup === previous.rowGroup;

    if (sameGroup) {
      current.push(field);
      continue;
    }

    if (
      !current ||
      (!previous?.rowGroup && current.length === 2) ||
      isWide(field) ||
      (previous && isWide(previous)) ||
      (!!previous?.rowGroup && previous.rowGroup !== field.rowGroup)
    ) {
      rows.push([field]);
      continue;
    }

    if (field.rowGroup) {
      rows.push([field]);
      continue;
    }

    current.push(field);
  }

  return rows;
};

/** Renders the visible fields two to a row. */
const FieldGroup = ({
  fields,
  values,
  errors,
  onChange,
  onBlur,
  isInColumns = false,
}: {
  fields: FieldConfig[];
  values: FormValues;
  errors: Record<string, string>;
  onChange: (name: string, value: string | boolean) => void;
  onBlur?: (name: string) => void;
  /** Two rows side by side, for a wide dialog. */
  isInColumns?: boolean;
}) => {
  const rows = useMemo(() => toRows(fields), [fields]);

  return (
    <div className={classnames(styles.formGrid, { [styles.columns]: isInColumns })}>
      {rows.map((row, rowIndex) => (
        <div
          // Checkboxes are short, so they share a line even on a phone.
          className={
            row.length > 1 && row.every((field) => field.kind === "switch")
              ? styles.switches
              : row.length === 3
                ? styles.row3
                : row.length > 1
                  ? classnames(styles.row, { [styles.short]: row.every(isShort) })
                  : isWide(row[0])
                    ? styles.spanning
                    : undefined
          }
          key={`row-${rowIndex}`}
        >
          {row.map((field) => (
            <Field
              key={field.name}
              field={withOptions(field, values)}
              value={values[field.name] ?? (field.kind === "switch" ? false : "")}
              error={errors[field.name]}
              hint={field.hint?.(values)}
              disabled={!isFieldEnabled(field, values)}
              onChange={onChange}
              onBlur={onBlur}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export { Field, FieldGroup, isWide };
export default Field;