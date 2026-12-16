import type { CalculatorDefinition } from "../types";
import { cagrCalculator, swp } from "./investing";
import { compound, ppf, simple, ssy } from "./saving";
import { epf, nps, retirement } from "./retirement";
import { goal, inflation } from "./planning";
import { creditCard, gratuity, gst, hra } from "./everyday";

/** Every quick calculator, by id. A page names one with a plain string. */
export const DEFINITIONS = {
  swp,
  cagr: cagrCalculator,
  ppf,
  ssy,
  "compound-interest": compound,
  "simple-interest": simple,
  retirement,
  epf,
  nps,
  goal,
  inflation,
  "credit-card-payoff": creditCard,
  hra,
  gratuity,
  gst,
} satisfies Record<string, CalculatorDefinition>;

export type CalculatorId = keyof typeof DEFINITIONS;

export const getDefinition = (id: CalculatorId): CalculatorDefinition => DEFINITIONS[id];
