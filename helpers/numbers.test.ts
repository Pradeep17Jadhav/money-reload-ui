import { isNumber, sanitizeROI, toDecimal } from "@/helpers/numbers";

describe("sanitizeROI", () => {
  it.each([
    ["8", "8"],
    ["8.5", "8.5"],
    ["8.99", "8.99"],
    ["8.567", "8.56"],
    ["-7.25%", "7.25"],
    ["12,5", "125"],
    ["1e3", "13"],
    ["abc", ""],
    ["", ""],
  ])("turns %j into the rate the input can hold: %j", (input, expected) => {
    expect(sanitizeROI(input)).toBe(expected);
  });

  it("keeps only the first two decimals when a second dot is typed", () => {
    expect(sanitizeROI("8.5.6")).toBe("8.56");
    expect(sanitizeROI("1.2.3")).toBe("1.23");
    expect(sanitizeROI("12.34.56.78")).toBe("12.34");
  });

  it("preserves a bare or dangling decimal point, so typing is not interrupted", () => {
    // Characterisation: the trailing-dot state is returned as-is rather than normalised away.
    expect(sanitizeROI(".")).toBe(".");
    expect(sanitizeROI(".5")).toBe(".5");
    expect(sanitizeROI("1..")).toBe("1.");
    expect(sanitizeROI("..")).toBe(".");
  });
});

describe("toDecimal", () => {
  it.each([
    [1.234, 1.23],
    [1.236, 1.24],
    [-1.239, -1.24],
    [0, 0],
    [100.5, 100.5],
  ])("rounds %f to two places: %f", (input, expected) => {
    expect(toDecimal(input)).toBe(expected);
  });

  it("honours a different number of places", () => {
    expect(toDecimal(1.23456, 3)).toBe(1.235);
    expect(toDecimal(1_234.5, 0)).toBe(1_235);
  });

  it("does not turn a non-number into a plausible zero", () => {
    expect(Number.isNaN(toDecimal(Number.NaN))).toBe(true);
    expect(toDecimal(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("isNumber", () => {
  it("rejects NaN and non-numbers", () => {
    expect(isNumber(0)).toBe(true);
    expect(isNumber(-1.5)).toBe(true);
    expect(isNumber(Number.NaN)).toBe(false);
    expect(isNumber("12")).toBe(false);
    expect(isNumber(null)).toBe(false);
  });
});
