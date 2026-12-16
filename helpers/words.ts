import { ToWords } from "to-words";

/**
 * Indian rupees read in lakh and crore ("Five Lakh"); every other currency reads in
 * thousands and millions ("Five Hundred Thousand"). One instance per numbering system.
 */
const converters = {
  indian: new ToWords({ localeCode: "en-IN" }),
  international: new ToWords({ localeCode: "en-US" }),
};

/** An amount spelled out in the numbering system its currency is read in. */
export const amountInWords = (
  value: number,
  currency: string = "INR",
): string =>
  (currency === "INR" ? converters.indian : converters.international).convert(
    value,
  );
