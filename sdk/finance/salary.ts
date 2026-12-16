/**
 * Salary and everyday tax helpers (India): HRA exemption, gratuity and GST.
 *
 * Pure functions. Amounts are whole currency units.
 */

/* ------------------------------------------------------------------ */
/* HRA                                                                 */
/* ------------------------------------------------------------------ */

export type HraInput = {
  /** Basic salary plus dearness allowance, for the period (month or year). */
  basic: number;
  /** HRA received from the employer, same period. */
  hraReceived: number;
  /** Rent actually paid, same period. */
  rentPaid: number;
  /** Delhi, Mumbai, Kolkata or Chennai. */
  isMetro: boolean;
};

export type HraResult = {
  exempt: number;
  taxable: number;
  /** The three amounts of section 10(13A); the exemption is the least of them. */
  limits: { received: number; rentOverTenPercent: number; percentOfBasic: number };
  /** Which of the three set the exemption. */
  limitedBy: "received" | "rentOverTenPercent" | "percentOfBasic";
};

/** Section 10(13A) / Rule 2A: the least of the three limits is exempt. */
export const hraExemption = ({
  basic,
  hraReceived,
  rentPaid,
  isMetro,
}: HraInput): HraResult | null => {
  if (!(basic > 0) || !(hraReceived >= 0) || !(rentPaid >= 0)) return null;
  const limits = {
    received: hraReceived,
    rentOverTenPercent: Math.max(0, rentPaid - basic * 0.1),
    percentOfBasic: basic * (isMetro ? 0.5 : 0.4),
  };
  const entries = Object.entries(limits) as [HraResult["limitedBy"], number][];
  const [limitedBy, exempt] = entries.reduce((least, entry) =>
    entry[1] < least[1] ? entry : least,
  );
  return {
    exempt: Math.round(exempt),
    taxable: Math.round(hraReceived - exempt),
    limits,
    limitedBy,
  };
};

/* ------------------------------------------------------------------ */
/* Gratuity                                                            */
/* ------------------------------------------------------------------ */

/** Tax-free ceiling on gratuity for private sector employees. */
export const GRATUITY_TAX_FREE_LIMIT = 2000000;

export type GratuityInput = {
  /** Last drawn monthly basic plus dearness allowance. */
  monthlySalary: number;
  years: number;
  /** Extra months beyond the whole years. */
  months?: number;
  /** Whether the employer is covered by the Payment of Gratuity Act, 1972. */
  coveredByAct?: boolean;
};

export type GratuityResult = {
  gratuity: number;
  /** The years of service the formula actually counts. */
  countedYears: number;
  taxFree: number;
  taxable: number;
  /** Fewer than five years of service: no statutory entitlement. */
  eligible: boolean;
};

/**
 * Covered: 15/26 of monthly salary per year, with a part year over six months rounded up.
 * Not covered: 15/30 of monthly salary per completed year.
 */
export const gratuityAmount = ({
  monthlySalary,
  years,
  months = 0,
  coveredByAct = true,
}: GratuityInput): GratuityResult | null => {
  if (!(monthlySalary > 0) || !(years >= 0) || !(months >= 0)) return null;
  const wholeYears = Math.floor(years + months / 12);
  const spareMonths = Math.round((years * 12 + months) % 12);
  const countedYears = coveredByAct && spareMonths > 6 ? wholeYears + 1 : wholeYears;
  const gratuity = Math.round(
    (monthlySalary * countedYears * 15) / (coveredByAct ? 26 : 30),
  );
  const taxFree = Math.min(gratuity, GRATUITY_TAX_FREE_LIMIT);
  return {
    gratuity,
    countedYears,
    taxFree,
    taxable: gratuity - taxFree,
    eligible: years + months / 12 >= 5,
  };
};

/* ------------------------------------------------------------------ */
/* GST                                                                 */
/* ------------------------------------------------------------------ */

export type GstMode = "add" | "remove";

export type GstResult = {
  /** Price before tax. */
  net: number;
  gst: number;
  /** Price including tax. */
  gross: number;
  /** Half the tax each, for an intra-state sale. */
  cgst: number;
  sgst: number;
};

/** "add": the amount is before tax. "remove": the amount already includes it. */
export const gstBreakdown = (amount: number, rate: number, mode: GstMode): GstResult | null => {
  if (!(amount > 0) || !(rate >= 0)) return null;
  const net = mode === "add" ? amount : amount / (1 + rate / 100);
  const gross = mode === "add" ? amount * (1 + rate / 100) : amount;
  const gst = gross - net;
  return { net, gst, gross, cgst: gst / 2, sgst: gst / 2 };
};
