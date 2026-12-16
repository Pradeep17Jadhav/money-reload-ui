import type { CalculatorDefinition } from "@/components/Calculator/Engine/types";
import { cagrCalculator, goalSip, swp } from "./definitions/investing";
import { ppf, ssy } from "./definitions/saving";
import {
  epf,
  gratuityCalculator,
  nps,
  retirement,
} from "./definitions/retirement";
import {
  creditCardPayoffCalculator,
  loanEligibilityCalculator,
  prepayVsInvestCalculator,
  rentVsBuyCalculator,
} from "./definitions/borrowing";
import { gst, hra } from "./definitions/tax";
import { compoundInterestCalculator, inflation } from "./definitions/everyday";

/** Every engine calculator, by id. Pages pass only the id across the server boundary. */
export const ENGINE_CALCULATORS: Record<string, CalculatorDefinition> =
  Object.fromEntries(
    [
      goalSip,
      swp,
      cagrCalculator,
      ppf,
      ssy,
      retirement,
      epf,
      nps,
      gratuityCalculator,
      loanEligibilityCalculator,
      prepayVsInvestCalculator,
      creditCardPayoffCalculator,
      rentVsBuyCalculator,
      hra,
      gst,
      compoundInterestCalculator,
      inflation,
    ].map((definition) => [definition.id, definition]),
  );
