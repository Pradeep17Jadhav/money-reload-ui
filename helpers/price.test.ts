import {
  convertPriceToInt,
  getUpdatedInterestRateWithValidation,
  getUpdatedNumberWithValidation,
  isInputStringAValidNumber,
} from "@/helpers/price";

describe("convertPriceToInt", () => {
  it.each([
    ["1,00,000", 100_000],
    ["1,234.56", 1_234],
    ["12.75", 12],
    ["-1,000", -1_000],
    ["12abc", 12],
  ])("parses %j as an integer: %i", (input, expected) => {
    expect(convertPriceToInt(input)).toBe(expected);
  });

  it("gives NaN for an input with no leading number", () => {
    expect(Number.isNaN(convertPriceToInt(""))).toBe(true);
    expect(Number.isNaN(convertPriceToInt("abc"))).toBe(true);
  });
});

describe("isInputStringAValidNumber", () => {
  it("accepts anything parseInt can start on", () => {
    expect(isInputStringAValidNumber("12")).toBe(true);
    expect(isInputStringAValidNumber("12.5")).toBe(true);
    expect(isInputStringAValidNumber("12abc")).toBe(true);
  });

  it("rejects an empty string and text with no leading digits", () => {
    expect(isInputStringAValidNumber("")).toBe(false);
    expect(isInputStringAValidNumber("abc")).toBe(false);
  });
});

describe("getUpdatedNumberWithValidation", () => {
  it.each([
    ["123", 5, false, 123],
    ["12.9", 5, false, 12],
    ["1,00,000", 0, true, 100_000],
    ["1,00,000", 0, false, 1],
  ])("parses %j (isPrice=%j) into %i", (input, original, isPrice, expected) => {
    expect(
      getUpdatedNumberWithValidation(input, original, isPrice as boolean)
    ).toBe(expected);
  });

  it("keeps the original value when the input is invalid", () => {
    expect(getUpdatedNumberWithValidation("abc", 42)).toBe(42);
    expect(getUpdatedNumberWithValidation("abc", -5)).toBe(-5);
  });

  it("falls back to zero when there is no usable original value", () => {
    expect(getUpdatedNumberWithValidation("abc")).toBe(0);
    expect(getUpdatedNumberWithValidation("abc", 0)).toBe(0);
    // Zero is falsy, so even a price-specific invalid input falls back to zero before min.
    expect(getUpdatedNumberWithValidation("abc", 0, true, 1, 10)).toBe(0);
  });

  it.each([
    ["-5", 0, 0],
    ["150", 0, 100],
    ["50", 0, 50],
  ])("clamps %j into the allowed range", (input, original, expected) => {
    expect(
      getUpdatedNumberWithValidation(input, original, false, 0, 100)
    ).toBe(expected);
  });

  it("clamps a price after removing separators", () => {
    expect(getUpdatedNumberWithValidation("1,50,000", 0, true, 0, 100_000)).toBe(
      100_000
    );
  });
});

describe("getUpdatedInterestRateWithValidation", () => {
  it.each([
    ["12.5", "8", "12.5"],
    ["0", "8", "0"],
    ["12.", "8", "12."],
    // Characterisation of the comma split in the source: parseInt/parseFloat still read the
    // leading number, so a comma-separated "decimal" is returned unchanged rather than rejected.
    ["12,5", "8", "12,5"],
    ["12,abc", "8", "12,abc"],
    ["1.2.3", "8", "1.2.3"],
  ])("accepts %j as typed: %j", (input, original, expected) => {
    expect(getUpdatedInterestRateWithValidation(input, original)).toBe(expected);
  });

  it("lets the user clear the field", () => {
    expect(getUpdatedInterestRateWithValidation("", "8")).toBe("");
  });

  it("preserves a dangling decimal point while typing", () => {
    expect(getUpdatedInterestRateWithValidation(".", "8")).toBe(".");
  });

  it("restores the original value for text that cannot start a number", () => {
    expect(getUpdatedInterestRateWithValidation("abc", "8")).toBe("8");
    expect(getUpdatedInterestRateWithValidation("abc", "")).toBe("");
  });

  it("clamps below the minimum and above the maximum", () => {
    expect(getUpdatedInterestRateWithValidation("-5", "8")).toBe("0");
    expect(getUpdatedInterestRateWithValidation("150", "8")).toBe("100");
    expect(getUpdatedInterestRateWithValidation("7", "8", 10, 20)).toBe("10");
    expect(getUpdatedInterestRateWithValidation("25", "8", 10, 20)).toBe("20");
  });
});
