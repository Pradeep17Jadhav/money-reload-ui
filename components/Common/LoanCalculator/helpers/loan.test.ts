import {
  formatRate,
  getCellValue,
  getPrintableMonthYear,
} from "@/components/Common/LoanCalculator/helpers/loan";
import { TableColumnKeys } from "@/components/Common/LoanCalculator/constants";
import {
  AmortisationTableFrequency,
  type AmortisationRow,
} from "@/types/Loan/LoanTypes";

const { Monthly, Yearly } = AmortisationTableFrequency;

/** A row as the schedule produces it, with all columns present. */
const row: AmortisationRow = {
  monthIndex: 0,
  year: 202601,
  principalPaid: 833,
  prepayments: 0,
  disbursements: 0,
  interestPaid: 833,
  totalPaid: 1_666,
  balance: 99_167,
  loanPaidPercent: 0.83,
  interestRate: 7.2,
  emi: 1_666,
};

const moneyFormatter = () => jest.fn((amount: number) => `Rs ${amount}`);

describe("getPrintableMonthYear", () => {
  it("reads a monthly YYYYMM as its short month, rolling the year from December to January", () => {
    expect(getPrintableMonthYear(Monthly, 202512)).toBe("Dec");
    // With the year it is the same December, and the next month carries the next year.
    expect(getPrintableMonthYear(Monthly, 202512, true)).toBe("Dec 2025");
    expect(getPrintableMonthYear(Monthly, 202601, true)).toBe("Jan 2026");
  });

  it("keeps a yearly row as its raw YYYYMM, with an optional year-only form", () => {
    expect(getPrintableMonthYear(Yearly, 202512)).toBe("202512");
    expect(getPrintableMonthYear(Yearly, 2025)).toBe("2025");
    expect(getPrintableMonthYear(Yearly, 202512, false, true)).toBe("2025");
    // A yearly row ignores `fullMonth`: there is no month name to spell out.
    expect(getPrintableMonthYear(Yearly, 202512, true)).toBe("202512");
  });
});

describe("formatRate", () => {
  it("pads a rate to exactly two decimals", () => {
    expect(formatRate(7.2)).toBe("7.20");
    expect(formatRate(7)).toBe("7.00");
    expect(formatRate(7.256)).toBe("7.26");
  });
});

describe("getCellValue", () => {
  it("renders ROI as a percentage, never through the money formatter", () => {
    const formatAmount = moneyFormatter();

    expect(
      getCellValue(
        { key: TableColumnKeys.ROI, label: "ROI" },
        row,
        Monthly,
        formatAmount
      )
    ).toBe("7.20%");
    expect(formatAmount).not.toHaveBeenCalled();
  });

  it("renders a month column as a month label, not money", () => {
    const formatAmount = moneyFormatter();

    expect(
      getCellValue(
        { key: TableColumnKeys.YEAR, label: "Year" },
        { ...row, year: 202512 },
        Monthly,
        formatAmount
      )
    ).toBe("Dec");
    expect(
      getCellValue(
        { key: TableColumnKeys.YEAR, label: "Year" },
        { ...row, year: 2025 },
        Yearly,
        formatAmount
      )
    ).toBe("2025");
    expect(formatAmount).not.toHaveBeenCalled();
  });
});
