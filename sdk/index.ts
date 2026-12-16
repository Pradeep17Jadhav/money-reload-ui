/**
 * The MoneyReload SDK: framework-free helpers shared across the app.
 *
 * Everything here is pure TypeScript with no React or browser dependency, so it can be
 * unit-tested in isolation and reused by any page, hook or service.
 */
export * from "./finance/loan";
export * from "./finance/returns";
export {
  buildAmortisation,
  resolveOverride,
  MAX_SCHEDULE_MONTHS,
} from "./finance/amortisation";
export type {
  AmortisationInput,
  AmortisationSchedule,
  AmortisationTotals,
  PrepaymentsByMonth,
} from "./finance/amortisation";
export * from "./finance/recurring";
export * from "./finance/growth";
export * from "./finance/planning";
export * from "./finance/schemes";
export * from "./finance/salary";
export * from "./finance/debt";
