import {
  fixedDepositValue,
  monthsIn,
  recurringDepositValue,
  sipValue,
  summariseReturns,
  totalInvested,
} from "@/sdk/finance/returns";

/**
 * Edge cases left over from `returns.test.ts`, which covers the ordinary FD / RD / SIP paths.
 * These pin the boundaries the calculators let a user reach: a partial month, a negative or
 * half-typed rate, a fifty-year term, an opening balance, and the anniversary a step-up lands on.
 */
const TENURE = { years: 0, months: 12, days: 0 } as const;

describe("monthsIn at the boundaries", () => {
  it("adds years, months and a fractional day-month", () => {
    // A day-month is 30.4375 days, so half of one is exactly 15.21875 days.
    expect(monthsIn({ years: 1, months: 3, days: 15.21875 })).toBe(15.5);
    expect(monthsIn({ years: 0, months: 6, days: 15.21875 })).toBe(6.5);
  });

  it("keeps a single day as a fraction rather than a whole month", () => {
    expect(monthsIn({ years: 0, months: 0, days: 1 })).toBeCloseTo(
      1 / 30.4375,
      10,
    );
  });
});

describe("totalInvested", () => {
  it("counts the opening amount once, on top of every instalment", () => {
    expect(
      totalInvested({
        monthlyAmount: 10_000,
        initialAmount: 50_000,
        tenure: { years: 1, months: 0, days: 0 },
      }),
    ).toBe(170_000);
  });

  it("treats an absent opening amount as nothing", () => {
    const args = {
      monthlyAmount: 1_000,
      tenure: TENURE,
    };

    expect(totalInvested(args)).toBe(12_000);
    expect(totalInvested({ ...args, initialAmount: 0 })).toBe(
      totalInvested(args),
    );
  });

  it("counts a fractional month as a fraction of an instalment", () => {
    expect(
      totalInvested({
        monthlyAmount: 1_000,
        tenure: { years: 0, months: 6, days: 15.21875 },
      }),
    ).toBe(6_500);

    // Does not round: a one-day term contributes a fraction of a rupee.
    expect(
      totalInvested({
        monthlyAmount: 100,
        tenure: { years: 0, months: 0, days: 1 },
      }),
    ).toBeCloseTo(100 / 30.4375, 10);
  });
});

describe("rates outside the ordinary range", () => {
  it("shrinks a fixed deposit at a negative rate", () => {
    // -5% a year compounded quarterly is -1.25% a quarter, four times.
    const value = fixedDepositValue({
      amount: 100_000,
      rate: -5,
      tenure: { years: 1, months: 0, days: 0 },
      compoundingsPerYear: 4,
    });

    expect(value).toBe(Math.round(100_000 * Math.pow(0.9875, 4)));
    expect(value).toBe(95_093);
    expect(value).toBeLessThan(100_000);
  });

  it("pays back exactly the deposits at a zero recurring rate", () => {
    expect(
      recurringDepositValue({
        monthlyAmount: 1_000,
        rate: 0,
        tenure: TENURE,
        compoundingsPerYear: 4,
      }),
    ).toBe(12_000);
  });

  it("ignores a step-up at a zero SIP rate and keeps the opening amount", () => {
    /*
     * The zero-term guard is first, then the zero-rate guard, and only then does the
     * step-up walk begin. At a zero rate the monthly rate is exactly zero, so the SIP returns
     * everything paid in plus the opening amount — a 10% step-up cannot change that.
     */
    const args = {
      monthlyAmount: 1_000,
      rate: 0,
      tenure: TENURE,
      initialAmount: 5_000,
    };

    expect(sipValue({ ...args, stepUpPercent: 10 })).toBe(17_000);
    expect(sipValue({ ...args, stepUpPercent: 10 })).toBe(sipValue(args));
    expect(sipValue({ ...args })).toBe(5_000 + 1_000 * 12);
    // With no opening balance it is just twelve flat instalments.
    expect(sipValue({ monthlyAmount: 1_000, rate: 0, tenure: TENURE })).toBe(
      12_000,
    );

    // The zero-term guard still wins before the rate is touched at all.
    expect(
      sipValue({
        ...args,
        tenure: { years: 0, months: 0, days: 0 },
        stepUpPercent: 10,
      }),
    ).toBe(5_000);
  });

  it("shrinks a recurring deposit at a negative rate", () => {
    const value = recurringDepositValue({
      monthlyAmount: 1_000,
      rate: -5,
      tenure: TENURE,
      compoundingsPerYear: 4,
    });

    expect(value).toBeLessThan(12_000);
    expect(value).toBeGreaterThan(0);
  });

  it("shrinks a SIP at a negative rate without dividing by zero", () => {
    const value = sipValue({
      monthlyAmount: 1_000,
      rate: -5,
      tenure: TENURE,
    });

    expect(Number.isNaN(value)).toBe(false);
    expect(value).toBeLessThan(12_000);
    expect(value).toBeGreaterThan(0);
  });

  it.each([
    [
      "fixed deposit",
      () =>
        fixedDepositValue({
          amount: 100_000,
          rate: Number.NaN,
          tenure: TENURE,
          compoundingsPerYear: 4,
        }),
    ],
    [
      "recurring deposit",
      () =>
        recurringDepositValue({
          monthlyAmount: 1_000,
          rate: Number.NaN,
          tenure: TENURE,
          compoundingsPerYear: 4,
        }),
    ],
    [
      "SIP",
      () =>
        sipValue({ monthlyAmount: 1_000, rate: Number.NaN, tenure: TENURE }),
    ],
  ])(
    "propagates an unparseable %s rate as NaN rather than a plausible number",
    (_name, run) => {
      // A half-typed rate reaching the arithmetic must read as broken, never as a return.
      expect(Number.isNaN(run())).toBe(true);
    },
  );

  it("still returns the opening amount for a NaN rate with no term", () => {
    // The zero-term guard runs before the rate is used at all.
    expect(
      sipValue({
        monthlyAmount: 1_000,
        rate: Number.NaN,
        tenure: { years: 0, months: 0, days: 0 },
        initialAmount: 50_000,
      }),
    ).toBe(50_000);
  });
});

describe("a fifty-year term", () => {
  it("compounds every quarter rather than capping the exponent", () => {
    // Rs 1,00,000 at 7% quarterly for 50 years: 100,000 × 1.0175^200.
    expect(
      fixedDepositValue({
        amount: 100_000,
        rate: 7,
        tenure: { years: 50, months: 0, days: 0 },
        compoundingsPerYear: 4,
      }),
    ).toBe(3_212_799);
  });

  it("walks all six hundred instalments of a fifty-year recurring deposit", () => {
    const value = recurringDepositValue({
      monthlyAmount: 100,
      rate: 6,
      tenure: { years: 50, months: 0, days: 0 },
      compoundingsPerYear: 4,
    });

    // 600 deposits of 100 are only 60,000; the rest is five decades of compounding.
    expect(Number.isFinite(value)).toBe(true);
    expect(value).toBeGreaterThan(60_000);
  });
});

describe("an opening balance on a recurring deposit", () => {
  it("adds the opening amount once, without compounding it", () => {
    const args = {
      monthlyAmount: 1_000,
      rate: 6,
      tenure: TENURE,
      compoundingsPerYear: 4,
    };
    const plain = recurringDepositValue(args);

    expect(recurringDepositValue({ ...args, initialAmount: 5_000 })).toBe(
      plain + 5_000,
    );
  });

  it("subtracts a negative opening amount rather than treating it as absent", () => {
    const args = {
      monthlyAmount: 1_000,
      rate: 6,
      tenure: TENURE,
      compoundingsPerYear: 4,
    };

    expect(recurringDepositValue({ ...args, initialAmount: -2_500 })).toBe(
      recurringDepositValue(args) - 2_500,
    );
  });
});

describe("the step-up anniversary", () => {
  const rate = 12;
  const monthlyAmount = 10_000;
  const monthlyRate = Math.pow(1 + rate / 100, 1 / 12) - 1;

  // The instalment rises after the twelfth payment, so the twelfth is still the old amount.
  const steppedMaturity = (months: number): number => {
    let total = 0;

    for (let month = 1; month <= months; month += 1) {
      const instalment =
        monthlyAmount * Math.pow(1.1, Math.floor((month - 1) / 12));
      total += instalment * Math.pow(1 + monthlyRate, months - month + 1);
    }

    return Math.round(total);
  };

  it("makes no difference until the twelfth instalment is complete", () => {
    const tenure = { years: 1, months: 0, days: 0 };

    expect(sipValue({ monthlyAmount, rate, tenure, stepUpPercent: 10 })).toBe(
      sipValue({ monthlyAmount, rate, tenure }),
    );
    expect(steppedMaturity(12)).toBe(
      sipValue({ monthlyAmount, rate, tenure, stepUpPercent: 10 }),
    );
  });

  it("charges the increased instalment from month thirteen", () => {
    const tenure = { years: 1, months: 1, days: 0 };
    const stepped = sipValue({
      monthlyAmount,
      rate,
      tenure,
      stepUpPercent: 10,
    });
    const flat = sipValue({ monthlyAmount, rate, tenure });

    expect(stepped).toBe(steppedMaturity(13));
    expect(stepped).toBeGreaterThan(flat);
    // Only the thirteenth instalment's 10% is extra. The two totals are each rounded, so the
    // observed gap can sit a rupee either side of that single contribution plus its interest.
    expect(stepped - flat).toBeGreaterThan(1_008);
    expect(stepped - flat).toBeLessThan(1_011);
  });

  it("compounds an opening balance alongside a stepped SIP", () => {
    const tenure = { years: 2, months: 0, days: 0 };
    const args = { monthlyAmount, rate, tenure, stepUpPercent: 10 };

    expect(sipValue({ ...args, initialAmount: 50_000 })).toBe(
      sipValue(args) + Math.round(50_000 * Math.pow(1 + monthlyRate, 24)),
    );
  });
});

describe("rounding fractional amounts", () => {
  it("rounds a deposit's value to whole rupees, not paise", () => {
    expect(
      fixedDepositValue({
        amount: 100.49,
        rate: 10,
        tenure: { years: 1, months: 0, days: 0 },
        compoundingsPerYear: 12,
      }),
    ).toBe(111);
  });

  it("keeps two places in the summary's multiple, which is where paise precision lives", () => {
    const summary = summariseReturns(1_000.25, 1_234.567);

    expect(summary.profit).toBeCloseTo(234.317, 3);
    expect(summary.timesMultiplied).toBe(1.23);
  });

  it("keeps a loss making a multiple below one", () => {
    expect(summariseReturns(1_000, 999).timesMultiplied).toBe(1);
    expect(summariseReturns(1_000, 500).timesMultiplied).toBe(0.5);
  });
});
