import type { SelectOption } from "@/constants/records";

/** Expiry is entered as a month and a four-digit year, stored as two numbers. */
export const EXPIRY_MONTH_OPTIONS: SelectOption[] = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
].map((label, index) => ({ value: String(index + 1), label }));

/** 10-year window starting from the current year, for credit/debit card expiry. */
export const EXPIRY_YEAR_OPTIONS: SelectOption[] = (() => {
  const year = new Date().getFullYear();
  return Array.from({ length: 10 }, (_, i) => {
    const y = String(year + i);
    return { value: y, label: y };
  });
})();
