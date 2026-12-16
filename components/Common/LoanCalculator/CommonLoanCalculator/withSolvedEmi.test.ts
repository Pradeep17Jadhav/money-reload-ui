import { withSolvedEmi } from "./CommonLoanCalculator";
import { calculateEmi } from "@/sdk/finance/loan";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/contexts/currency", () => ({ useCurrency: jest.fn() }));

const terms = {
  loanAmount: 1_000_000,
  roi: "9",
  tenure: { years: 10, months: 0, days: 0 },
};

describe("withSolvedEmi", () => {
  it("leaves the overrides alone when no EMI was typed", () => {
    const overrides = { 3: { roi: 8 } };
    expect(withSolvedEmi(overrides, { ...terms })).toBe(overrides);
  });

  it("leaves the overrides alone when the typed EMI is the one the tenure implies", () => {
    const overrides = {};
    const fixedEmi = calculateEmi(1_000_000, 9, 120);
    expect(withSolvedEmi(overrides, { ...terms, fixedEmi })).toBe(overrides);
  });

  it("pins a different typed EMI to month 0 so the saved schedule restores exactly", () => {
    const result = withSolvedEmi(
      { 5: { roi: 8 } },
      { ...terms, fixedEmi: 15_000 },
    );
    expect(result[0]).toEqual({ emi: 15_000 });
    expect(result[5]).toEqual({ roi: 8 });
  });

  it("never replaces an EMI the user set on month 0 by hand", () => {
    const overrides = { 0: { emi: 20_000 } };
    expect(withSolvedEmi(overrides, { ...terms, fixedEmi: 15_000 })).toBe(
      overrides,
    );
  });
});
