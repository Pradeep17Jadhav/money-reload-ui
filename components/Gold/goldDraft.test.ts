import type { GoldHolding } from "@/types/GoldTypes";
import {
  billOfDraft,
  draftOfHolding,
  emptyGoldDraft,
  parseGold,
  withKind,
  withMarking,
} from "./goldDraft";
import type { GoldDraft } from "./goldDraft";

const chain = (overrides: Partial<GoldDraft> = {}): GoldDraft => ({
  ...emptyGoldDraft(),
  name: " Chain ",
  grams: "10.5",
  pieces: "2",
  ratePaid: "10,000",
  purchaseDate: "2025-01-15",
  ...overrides,
});

const payloadOf = (draft: GoldDraft) => {
  const parsed = parseGold(draft);
  if ("errors" in parsed) throw new Error(JSON.stringify(parsed.errors));
  return parsed.payload;
};
const errorsOf = (draft: GoldDraft) => {
  const parsed = parseGold(draft);
  return "errors" in parsed ? parsed.errors : {};
};

describe("the gold form", () => {
  it("starts as a hallmarked ornament with an 8% making charge and GST", () => {
    expect(emptyGoldDraft()).toMatchObject({
      kind: "ornament",
      marking: "hallmark",
      purity: "916",
      makingChargePercent: "8",
      gstPercent: "3",
      makingGstPercent: "5",
    });
  });

  it("brings the usual purity and charges of another kind", () => {
    expect(withKind(chain(), "coin")).toMatchObject({ purity: "999", makingChargePercent: "0" });
    expect(withKind(chain(), "sovereign_bond")).toMatchObject({ gstPercent: "0" });
  });

  it("keeps the purity in the list of the marking", () => {
    expect(withMarking(chain({ purity: "750" }), "kdm").purity).toBe("750");
    expect(withMarking(chain({ purity: "958" }), "kdm").purity).toBe("916");
    expect(withMarking(chain({ purity: "920", marking: "kdm" }), "hallmark").purity).toBe("916");
  });

  it("sends paise, grams of one piece and a marking for ornaments only", () => {
    expect(payloadOf(chain())).toMatchObject({
      name: "Chain",
      grams: 10.5,
      pieces: 2,
      fineness: 916,
      marking: "hallmark",
      ratePaid: 1_000_000,
      amountPaid: null,
      otherCharges: 0,
      notes: null,
    });
    expect(payloadOf(withKind(chain(), "coin")).marking).toBeNull();
  });

  it("takes a total instead of a rate, and nothing for a gift", () => {
    expect(payloadOf(chain({ costBy: "total", amountPaid: "0" }))).toMatchObject({
      ratePaid: null,
      amountPaid: 0,
    });
  });

  it.each([
    ["name", { name: " " }],
    ["grams", { grams: "0" }],
    ["grams", { grams: "1.23456" }],
    ["pieces", { pieces: "1.5" }],
    ["otherFineness", { purity: "other", otherFineness: "1000" }],
    ["ratePaid", { ratePaid: "" }],
    ["amountPaid", { costBy: "total" as const, amountPaid: "" }],
    ["makingChargePercent", { makingChargePercent: "120" }],
    ["purchaseDate", { purchaseDate: "2999-01-01" }],
  ])("refuses a wrong %s", (field, overrides) => {
    expect(Object.keys(errorsOf(chain(overrides)))).toEqual([field]);
  });

  it("previews the bill once there is a weight and a rate", () => {
    // 21 g at 10,000: 2,10,000 + 16,800 making + 6,300 and 840 GST.
    expect(billOfDraft(chain())?.total).toBe(23_394_000);
    expect(billOfDraft(chain({ ratePaid: "" }))).toBeNull();
    expect(billOfDraft(chain({ costBy: "total" }))).toBeNull();
  });

  it("opens a saved item as it was entered", () => {
    const { grams, ...payload } = payloadOf(
      chain({ purity: "other", otherFineness: "900", marking: "kdm", otherCharges: "53" }),
    );
    const holding = { ...payload, id: "g1", gramsEach: grams } as GoldHolding;
    expect(draftOfHolding(holding)).toMatchObject({ purity: "other", otherFineness: "900" });
    expect(payloadOf(draftOfHolding(holding))).toEqual({ ...payload, grams });
  });
});
