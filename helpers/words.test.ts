import { amountInWords } from "./words";

describe("amountInWords", () => {
  it("reads rupees in lakh and crore", () => {
    expect(amountInWords(500000, "INR")).toBe("Five Lakh");
    expect(amountInWords(25000000, "INR")).toBe("Two Crore Fifty Lakh");
  });

  it("reads every other currency in thousands and millions", () => {
    expect(amountInWords(500000, "USD")).toBe("Five Hundred Thousand");
    expect(amountInWords(2500000, "GBP")).toBe(
      "Two Million Five Hundred Thousand",
    );
  });

  it("defaults to the Indian system", () => {
    expect(amountInWords(100000)).toBe("One Lakh");
  });
});
