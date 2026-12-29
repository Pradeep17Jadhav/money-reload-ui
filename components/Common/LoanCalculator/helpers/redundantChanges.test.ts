import dayjs from "dayjs";
import { dropRedundantChanges } from "@/components/Common/LoanCalculator/helpers/redundantChanges";
import { buildCalculationPayload } from "@/components/Common/LoanCalculator/helpers/calculationPayload";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import type { AmortisationOverrides } from "@/types/Loan/LoanTypes";

/*
 * Month indices stand for months from the start of the loan. The loan was set up at 8% with an
 * EMI of 41,822.50 (the saved terms produce that figure).
 */
const TERMS = { baseRate: 8, baseEmi: 41822.5 };
const OCTOBER = 9;
const NOVEMBER = 10;

describe("dropRedundantChanges: rate", () => {
  it("the October/November example: a November rate equal to October's is dropped", () => {
    // October 9% then 10%; November 10%. Then October is set back to 10%, so both match.
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { roi: 10 },
      [NOVEMBER]: { roi: 10 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual({
      [OCTOBER]: { roi: 10 },
    });
  });

  it("keeps a rate that differs from the rate in force", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { roi: 9 },
      [NOVEMBER]: { roi: 10 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual(overrides);
  });

  it("drops a rate equal to the loan's own rate when nothing came before it", () => {
    expect(dropRedundantChanges({ [OCTOBER]: { roi: 8 } }, TERMS)).toEqual({});
  });

  it("keeps the rate in force across a dropped month, so a later change still compares", () => {
    // 8 -> 10 in October, 10 again in November (dropped), 9 in December (kept).
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { roi: 10 },
      [NOVEMBER]: { roi: 10 },
      11: { roi: 9 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual({
      [OCTOBER]: { roi: 10 },
      11: { roi: 9 },
    });
  });
});

describe("dropRedundantChanges: EMI", () => {
  it("drops an EMI that repeats the EMI in force from the month before", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { emi: 42000 },
      [NOVEMBER]: { emi: 42000 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual({
      [OCTOBER]: { emi: 42000 },
    });
  });

  it("drops an EMI equal to the saved terms' EMI, when nothing changed it before", () => {
    expect(dropRedundantChanges({ [OCTOBER]: { emi: 41822.5 } }, TERMS)).toEqual({});
  });

  it("keeps an EMI that differs by even a paisa from the one in force", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { emi: 42000 },
      [NOVEMBER]: { emi: 42000.01 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual(overrides);
  });

  it("keeps a solved loan's pinned first-month EMI, which the saved terms do not produce", () => {
    // A solved tenure runs on its EMI, so the first month's EMI differs from the terms' own.
    const pinned: AmortisationOverrides = { 0: { emi: 45000 } };

    expect(dropRedundantChanges(pinned, TERMS)).toEqual(pinned);
  });
});

describe("dropRedundantChanges: one-off values", () => {
  it("keeps two equal prepayments, because they are two real payments", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { prepayment: 100000 },
      [NOVEMBER]: { prepayment: 100000 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual(overrides);
  });

  it("keeps two equal additional disbursements", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { disbursement: 50000 },
      [NOVEMBER]: { disbursement: 50000 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual(overrides);
  });

  it("keeps a prepayment or disbursement even when it is the only thing in its month", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { prepayment: 0 },
      [NOVEMBER]: { disbursement: 0 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual(overrides);
  });
});

describe("dropRedundantChanges: a month with several changes", () => {
  it("drops only the redundant EMI and rate from a month, and keeps its prepayment", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { emi: 42000 },
      [NOVEMBER]: { emi: 42000, roi: 8, prepayment: 5000 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual({
      [OCTOBER]: { emi: 42000 },
      [NOVEMBER]: { prepayment: 5000 },
    });
  });

  it("removes a month whose only changes were redundant, and keeps the rest", () => {
    const overrides: AmortisationOverrides = {
      [OCTOBER]: { emi: 42000, roi: 10 },
      [NOVEMBER]: { emi: 42000, roi: 10 },
    };

    expect(dropRedundantChanges(overrides, TERMS)).toEqual({
      [OCTOBER]: { emi: 42000, roi: 10 },
    });
  });

  it("removes a field left unset, so a cleared change does not stay in the saved loan", () => {
    const overrides = {
      [OCTOBER]: { roi: undefined, prepayment: undefined, emi: 15000 },
      [NOVEMBER]: { roi: undefined, emi: undefined },
    } as AmortisationOverrides;

    expect(dropRedundantChanges(overrides, TERMS)).toEqual({
      [OCTOBER]: { emi: 15000 },
    });
  });

  it("returns nothing for no changes", () => {
    expect(dropRedundantChanges({}, TERMS)).toEqual({});
  });
});

describe("dropRedundantChanges: the saved payload", () => {
  it("the payload no longer carries the dropped November change", () => {
    const beforeCleanup: AmortisationOverrides = {
      [OCTOBER]: { roi: 10 },
      [NOVEMBER]: { roi: 10 },
    };

    const payload = buildCalculationPayload(
      {
        loanCalculatorType: LoanCalculatorType.HOME,
        currency: "INR",
        loanAmount: 5000000,
        roi: "8",
        tenure: { years: 20, months: 0, days: 0 },
        startMonth: dayjs("2026-01-01"),
        prepayments: [],
        overrides: dropRedundantChanges(beforeCleanup, TERMS),
      },
      { name: "Home loan", description: "" },
    );

    expect(payload?.monthChanges?.map((change) => change.monthIndex)).toEqual([
      OCTOBER,
    ]);
  });
});
