"use client";

import { useCallback, useMemo, useState } from "react";
import { useCurrency } from "@/contexts/currency";
import type { FieldDef, FieldValues, NumberField } from "./types";
import { OUTSIDE_INR_FACTOR, roundNice } from "./format";

/** A money field's range and defaults in the visitor's currency. */
export const scaledNumberField = (
  field: NumberField,
  isINR: boolean,
): NumberField => {
  if (field.unit !== "money" || isINR || field.scaleOutsideINR === false)
    return field;
  const scale = (value: number) => roundNice(value * OUTSIDE_INR_FACTOR);
  return {
    ...field,
    min: field.min === 0 ? 0 : Math.max(1, scale(field.min)),
    max: scale(field.max),
    step: Math.max(1, roundNice(field.step * OUTSIDE_INR_FACTOR)),
    default: scale(field.default),
    chips: field.chips?.map(scale),
  };
};

export const defaultValues = (
  fields: FieldDef[],
  isINR: boolean,
): FieldValues =>
  Object.fromEntries(
    fields.map((field) => [
      field.key,
      field.kind === "number"
        ? scaledNumberField(field, isINR).default
        : field.default,
    ]),
  );

/**
 * The form state for a definition: starts from its defaults in the visitor's currency and
 * resets to them when the currency changes (a ₹ amount means nothing in $).
 */
export const useFieldValues = (fields: FieldDef[]) => {
  const { isINR } = useCurrency();
  const [state, setState] = useState(() => ({
    isINR,
    values: defaultValues(fields, isINR),
  }));

  // Reset during render when the currency flips, rather than in an effect.
  let current = state;
  if (state.isINR !== isINR) {
    current = { isINR, values: defaultValues(fields, isINR) };
    setState(current);
  }

  const setValue = useCallback(
    (key: string, value: number | boolean | string) =>
      setState((previous) => ({
        ...previous,
        values: { ...previous.values, [key]: value },
      })),
    [],
  );

  const resolvedFields = useMemo(
    () =>
      fields.map((field) =>
        field.kind === "number" ? scaledNumberField(field, isINR) : field,
      ),
    [fields, isINR],
  );

  return { values: current.values, setValue, fields: resolvedFields };
};
