import type { SelectOption } from "@/constants/records";

/**
 * The issuers the card form offers.
 *
 * `bankName` is a free string on the API — deliberately, so a new bank needs no migration — but
 * a form that asks the user to type it invites a dozen spellings of the same bank. These are the
 * issuers most Indian cardholders hold; `Other` keeps the list from being a closed set.
 */
export const BANK_OPTIONS: SelectOption[] = [
  { value: "HDFC Bank", label: "HDFC Bank" },
  { value: "ICICI Bank", label: "ICICI Bank" },
  { value: "State Bank of India", label: "State Bank of India" },
  { value: "Axis Bank", label: "Axis Bank" },
  { value: "Kotak Mahindra Bank", label: "Kotak Mahindra Bank" },
  { value: "Punjab National Bank", label: "Punjab National Bank" },
  { value: "Bank of Baroda", label: "Bank of Baroda" },
  { value: "Canara Bank", label: "Canara Bank" },
  { value: "IndusInd Bank", label: "IndusInd Bank" },
  { value: "Yes Bank", label: "Yes Bank" },
  { value: "IDFC FIRST Bank", label: "IDFC FIRST Bank" },
  { value: "Federal Bank", label: "Federal Bank" },
  { value: "Union Bank of India", label: "Union Bank of India" },
  { value: "Indian Bank", label: "Indian Bank" },
  { value: "Central Bank of India", label: "Central Bank of India" },
  { value: "Other", label: "Other" },
];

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
