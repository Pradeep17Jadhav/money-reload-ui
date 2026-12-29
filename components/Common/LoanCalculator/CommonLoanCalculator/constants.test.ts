import type { Currency } from "@/contexts/currency";
import {
  getLoanAmountInverseScaleByCurrency,
  getLoanAmountScaleByCurrency,
} from "./constants";

/*
 * The loan slider maps a position to an amount (scale) and back (inverse scale). Each currency
 * has its own steps, so the two must undo each other across the whole slider, and the amount
 * must grow with the position.
 */
const CURRENCIES: Currency[] = [
  "INR",
  "AUD",
  "CAD",
  "CHF",
  "CNY",
  "EUR",
  "GBP",
  "HKD",
  "JPY",
  "SGD",
  "USD",
];

const POSITIONS = Array.from({ length: 150 }, (_, index) => index + 1);

describe.each(CURRENCIES)("loan slider steps in %s", (currency) => {
  const scale = getLoanAmountScaleByCurrency(currency);
  const inverse = getLoanAmountInverseScaleByCurrency(currency);

  it("reads back the position it was set from", () => {
    for (const position of POSITIONS) {
      const back = inverse(scale(position));
      expect(Math.abs(back - position)).toBeLessThan(1e-6);
    }
  });

  it("gives a larger amount for a larger position", () => {
    const amounts = POSITIONS.map((position) => scale(position));
    for (let index = 1; index < amounts.length; index += 1) {
      expect(amounts[index]).toBeGreaterThan(amounts[index - 1]);
    }
  });
});
