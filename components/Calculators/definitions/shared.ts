import type { FieldValues } from "@/components/Calculator/Engine/types";

/** A field's number, never NaN. */
export const num = (values: FieldValues, key: string): number => {
  const value = Number(values[key]);
  return Number.isFinite(value) ? value : 0;
};

export const bool = (values: FieldValues, key: string): boolean =>
  values[key] === true;

export const yearLabel = (year: number) => `Year ${year}`;

/** "Enter a … to see …" message for an input that must be above zero. */
export const needs = (what: string) => ({
  error: `Enter ${what} to see the result.`,
});
