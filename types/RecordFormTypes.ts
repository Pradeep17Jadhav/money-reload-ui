
/**
 * Declarative field descriptions for the record forms.
 *
 * Each resource supplies a list of these plus a payload builder, and one generic
 * renderer draws the form, validates it and turns it into the request body.
 * That keeps four CRUD forms from becoming four hand-maintained near-copies.
 */

/** Form state. Every control is a string, except the switches. */
export type FormValues = Record<string, string | boolean>;

export type FormErrors = Record<string, string>;

export type FieldVisibility = {
  /** Another field whose value decides whether this one is shown. */
  name: string;
  /**
   * The value that makes this field appear.
   *
   * A list, as well as a single value, because one field often belongs to a *group* of values
   * rather than one: an investment's rate of return applies to every fixed-return type and to
   * none of the others. Repeating the field once per type would work and would be a list of
   * near-identical entries to keep in step; one entry with the group it belongs to says what it
   * means.
   */
  equals: string | boolean | Array<string | boolean>;
};

type FieldBase = {
  name: string;
  label: string;
  visibleWhen?: FieldVisibility;
  /** For a rule that reads more than one field, which `visibleWhen` cannot say. */
  isVisible?: (values: FormValues) => boolean;
  /** A line under the field, worked out from the form, while it has no error. */
  hint?: (values: FormValues) => string | undefined;
  /**
   * A field the form owns but the API does not store.
   *
   * It exists to drive the fields that *are* stored, and its value is worked out from them, so
   * sending it would be sending a key the endpoint does not list — which every one of these
   * endpoints rejects outright. Excluded from the payload on create and from the
   * clears-a-hidden-field loop on edit.
   */
  formOnly?: boolean;
  /**
   * Disabled until the named field holds a value.
   *
   * The sibling of {@link FieldVisibility}, and deliberately a weaker condition: `visibleWhen`
   * asks "does this apply at all", this asks "is there anything yet to apply it to". An end
   * date with no start date has nothing to count from, so it is shown but cannot be set.
   */
  enabledWhen?: { name: string };
  /** Consecutive fields sharing the same rowGroup are rendered on one horizontal row. */
  rowGroup?: string;
  /** Optional and seldom filled in, so it waits under "more options" at the end of the form. */
  isExtra?: boolean;
};

export type TextFieldConfig = FieldBase & {
  kind: "text";
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  multiline?: boolean;
  /**
   * A rule the value must satisfy, beyond its length.
   *
   * For a field whose shape is fixed rather than merely bounded — the last four digits of a
   * card are exactly four digits, not a string of up to four. Checked before the request, so
   * the user is not told by a round trip.
   */
  pattern?: { regex: RegExp; message: string };
  /** A fixed prefix shown inside the box, such as the masked part of a card number. */
  prefix?: string;
  /** Hints the on-screen keyboard on a phone. */
  inputMode?: "numeric" | "text";
};

/** Rupees in, integer paise out. */
export type MoneyFieldConfig = FieldBase & {
  kind: "money";
  required?: boolean;
  /** `currentAmount` and `taxPaid` may legitimately be zero. */
  allowZero?: boolean;
};

/** A plain integer, such as `emiDay` or `tenureMonths`. Not money. */
export type NumberFieldConfig = FieldBase & {
  kind: "number";
  required?: boolean;
  min?: number;
  max?: number;
};

/** A percentage such as `interestRate`. Never treated as money. */
export type PercentFieldConfig = FieldBase & {
  kind: "percent";
  required?: boolean;
};

export type DateFieldConfig = FieldBase & {
  kind: "date";
  /** Emptying it on an edit takes the stored date away. */
  clearable?: boolean;
  required?: boolean;
  /** Guards against picking a date before the loan starts, as `endDate` does. */
  min?: string;
  max?: string;
};

export type SelectFieldConfig = FieldBase & {
  kind: "select";
  required?: boolean;
  options: { value: string; label: string }[];
  /**
   * The options' values are numbers on the wire, not strings.
   *
   * A dropdown can only carry string values — that is what an `<option>` holds — so a control
   * picking from a closed set of *numbers* has to say so, or the chosen `"4"` goes to an API
   * expecting a number and comes back as `expected number, received string`.
   *
   * Opt-in rather than inferred, because a select whose values are genuinely strings — every
   * enum in this app — must keep being sent as strings.
   */
  numeric?: boolean;
  /** Can be emptied again; emptying a stored value sends `null`. */
  clearable?: boolean;
  /**
   * The options when they depend on the form, such as the accounts a UPI payment can name, which
   * change with the payment mode. Wins over `options` where both are set.
   */
  optionsFor?: (values: FormValues) => { value: string; label: string }[];
  /** Optional leading element for each option, such as a bank's badge. */
  optionIcon?: (value: string) => React.ReactNode;
};

export type SwitchFieldConfig = FieldBase & {
  kind: "switch";
};

/** A tag and subtag, held as "tagId:subtagId" and sent as `tagId` and `subtagId`. */
export type TagFieldConfig = FieldBase & {
  kind: "tag";
  required?: boolean;
  clearable?: boolean;
};

export type FieldConfig =
  | TextFieldConfig
  | MoneyFieldConfig
  | NumberFieldConfig
  | PercentFieldConfig
  | DateFieldConfig
  | SelectFieldConfig
  | TagFieldConfig
  | SwitchFieldConfig;

/**
 * A rule the server enforces across two fields. The API returns these as
 * `validation_failed` with no `details`, so they are checked before submitting
 * rather than after a round trip.
 */
export type CrossFieldRule = {
  fields: [string, string];
  /** True when the pair is valid. */
  isValid: (values: FormValues) => boolean;
  message: string;
  /** The field the message is attached to. */
  attachTo: string;
};
