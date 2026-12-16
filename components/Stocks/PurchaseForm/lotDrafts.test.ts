import {
  draftsToLots,
  lotToDraft,
} from "@/components/Stocks/PurchaseForm/lotDrafts";
import type { LotDraft } from "@/components/Stocks/PurchaseForm/lotDrafts";

const draft = (overrides: Partial<LotDraft> = {}): LotDraft => ({
  key: "k",
  date: "2025-01-10",
  quantity: "10",
  price: "1,250.55",
  isGift: false,
  isIPO: false,
  ...overrides,
});

describe("draftsToLots", () => {
  it("converts rupees to integer paise per share and keeps existing ids", () => {
    expect(
      draftsToLots([draft({ id: "abc", isIPO: true })], "2026-01-01"),
    ).toEqual({
      lots: [
        {
          id: "abc",
          date: "2025-01-10",
          quantity: 10,
          price: 125_055,
          isGift: false,
          isIPO: true,
        },
      ],
    });
  });

  it.each([
    ["fractional shares", { quantity: "1.5" }, "quantity"],
    ["zero shares", { quantity: "0" }, "quantity"],
    ["three decimals", { price: "10.555" }, "price"],
    ["free but not a gift", { price: "0" }, "price"],
    ["future date", { date: "2027-01-01" }, "date"],
    ["no date", { date: "" }, "date"],
  ])("rejects %s", (_label, overrides, field) => {
    const result = draftsToLots(
      [draft(overrides as Partial<LotDraft>)],
      "2026-01-01",
    );
    expect("errors" in result && result.errors[0]).toHaveProperty(field);
  });

  it("allows a gift at zero cost and round-trips an existing lot", () => {
    expect(
      draftsToLots([draft({ price: "0", isGift: true })], "2026-01-01"),
    ).toHaveProperty("lots");
    const back = lotToDraft({
      id: "l1",
      date: "2024-02-02",
      quantity: 3,
      price: 99_950,
      amount: 299_850,
      openQuantity: 3,
      isGift: false,
      isIPO: false,
      figures: {
        invested: 299_850,
        currentValue: null,
        pnl: null,
        pnlPercent: null,
        daysHeld: 0,
        cagrPercent: null,
      },
    });
    expect(back).toMatchObject({ id: "l1", quantity: "3", price: "999.50" });
  });
});
