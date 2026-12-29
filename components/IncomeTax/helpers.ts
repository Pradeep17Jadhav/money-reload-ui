import {
  CalculatedTaxSlab,
  ITOtherTax,
  TaxSlab,
  TaxType,
} from "@/types/ConfigTypes";

export const getApplicableTaxSlabs = (
  income: number,
  slabs: TaxSlab[],
): CalculatedTaxSlab[] => {
  let remainingIncome = income;
  const slabData = slabs
    .map(({ incomeFrom, incomeTo, taxInPercent }) => {
      const isLastSlab = incomeTo === -1;
      const slabTotalAmount = incomeTo - incomeFrom;
      const doesCalculationCompletes =
        isLastSlab || remainingIncome < slabTotalAmount;
      const taxableAmountInSlab = doesCalculationCompletes
        ? remainingIncome
        : slabTotalAmount;
      const applicableTax = (taxableAmountInSlab * taxInPercent) / 100;
      remainingIncome -= taxableAmountInSlab;
      return {
        incomeFrom,
        incomeTo: incomeFrom + taxableAmountInSlab,
        taxInPercent,
        applicableTax,
      };
    })
    .filter(({ applicableTax }) => !!applicableTax);
  return slabData;
};

export const getTotalTaxFromApplicableTaxSlabs = (
  applicableTaxSlabs: CalculatedTaxSlab[],
) =>
  applicableTaxSlabs.reduce((acc, { applicableTax }) => acc + applicableTax, 0);

/** The surcharge on income above the new regime's top band is capped at this percentage. */
export const NEW_REGIME_MAX_SURCHARGE_PERCENT = 25;

export type OtherTaxContext = {
  /** The total taxable income the surcharge tiers are read against. */
  income: number;
  /** The slab tax on an income, before any surcharge or cess. */
  taxAt: (income: number) => number;
  /** A ceiling on the surcharge percentage, where the regime sets one. */
  maxSurchargePercent?: number;
};

const slabContaining = (slabs: TaxSlab[], income: number) =>
  slabs.find(
    ({ incomeFrom, incomeTo }) =>
      income >= incomeFrom && (incomeTo === -1 || income <= incomeTo),
  );

/**
 * The surcharge on the tax, with marginal relief. The tier's rate applies to the whole tax,
 * but just above a tier's threshold the surcharge may not take more than the income that
 * crossed it: tax plus surcharge stays within the tax at the threshold plus the excess.
 */
const surchargeFor = (
  baseTax: number,
  surchargeTax: TaxType,
  { income, taxAt, maxSurchargePercent }: OtherTaxContext,
): { amount: number; percent: number } => {
  const tiers = surchargeTax.slabs ?? [];
  const capped = (percent: number) =>
    maxSurchargePercent === undefined
      ? percent
      : Math.min(percent, maxSurchargePercent);
  const tier = slabContaining(tiers, income);
  if (!tier || baseTax <= 0 || capped(tier.taxInPercent) <= 0) {
    return { amount: 0, percent: 0 };
  }

  const percent = capped(tier.taxInPercent);
  const fullSurcharge = (baseTax * percent) / 100;

  // The threshold is the top of the band below this tier, where the surcharge rate is the
  // lower band's rate.
  const threshold = tier.incomeFrom - 1;
  const lowerPercent = capped(
    slabContaining(tiers, threshold)?.taxInPercent ?? 0,
  );
  const taxAtThreshold = taxAt(threshold) * (1 + lowerPercent / 100);
  const allowed = Math.max(0, taxAtThreshold + (income - threshold) - baseTax);

  return { amount: Math.min(fullSurcharge, allowed), percent };
};

/**
 * The taxes charged on top of the slab tax: the surcharge (a tiered tax on income, with its
 * marginal relief) and the percentage taxes such as cess. Cess is charged on the tax plus the
 * surcharge, so it is worked out after the surcharge.
 */
export const calculateOtherTaxes = (
  baseTax: number,
  taxTypes: TaxType[],
  context?: OtherTaxContext,
) => {
  const surchargeTax = taxTypes.find(({ type }) => type === "slabs");
  const surcharge = surchargeTax
    ? context
      ? surchargeFor(baseTax, surchargeTax, context)
      : { amount: 0, percent: 0 }
    : { amount: 0, percent: 0 };
  const taxedAmount = baseTax + surcharge.amount;

  return taxTypes.reduce(
    (acc, taxType) => {
      const { name, type, value } = taxType;
      if (taxType === surchargeTax) {
        if (surcharge.amount > 0) {
          acc.push({
            name,
            applicableTax: surcharge.amount,
            taxPercent: surcharge.percent,
          });
        }
        return acc;
      }
      let currentTax = 0;
      if (type === "percent" && value) {
        currentTax = (taxedAmount * value) / 100;
      }
      if (!!currentTax) {
        acc.push({ name, applicableTax: currentTax, taxPercent: value || 0 });
      }
      return acc;
    },
    <ITOtherTax[]>[],
  );
};

export const getTotalTaxFromOtherTaxes = (otherTaxes: ITOtherTax[]) =>
  otherTaxes.reduce((acc, { applicableTax }) => acc + applicableTax, 0);
