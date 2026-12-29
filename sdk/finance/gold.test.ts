import { goldPrice, goldWorth, rateOfFineness } from "@/sdk/finance/gold";

describe("goldPrice", () => {
  const chain = {
    grams: 10,
    ratePerGram: 10_000,
    makingChargePercent: 8,
    gstPercent: 3,
    makingGstPercent: 5,
  };

  it("adds the making charge, and GST on the gold and on the making charge", () => {
    expect(goldPrice({ ...chain, otherCharges: 53 })).toEqual({
      metal: 100_000,
      making: 8_000,
      gst: 3_400,
      other: 53,
      total: 111_453,
    });
  });

  it("is only the metal without charges", () => {
    const bond = { ...chain, makingChargePercent: 0, gstPercent: 0, makingGstPercent: 0 };
    expect(goldPrice(bond).total).toBe(100_000);
  });
});

describe("purity", () => {
  it("prices a gram, and values a weight, by the pure gold in it", () => {
    expect(rateOfFineness(12_000, 916)).toBe(10_992);
    expect(rateOfFineness(12_000, 750)).toBe(9_000);
    expect(goldWorth(20, 916, 12_000)).toBe(219_840);
  });
});
