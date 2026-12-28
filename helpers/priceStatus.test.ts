import { NO_PRICE_STATUS, withPriceStatus } from "@/helpers/priceStatus";

describe("withPriceStatus", () => {
  it("fills in a missing price status so no page reads an undefined field", () => {
    const old = { items: [], summary: { totals: 1 } } as unknown as {
      items: never[];
      summary: { totals: number };
    };

    const filled = withPriceStatus(old);

    expect(filled.summary.prices).toEqual(NO_PRICE_STATUS);
    expect(filled.summary.totals).toBe(1);
  });

  it("keeps a price status the server sent", () => {
    const prices = {
      fetchedAt: "2026-12-28T09:00:00.000Z",
      refresh: { allowed: true, nextAllowedAt: null },
    };

    expect(withPriceStatus({ summary: { prices } }).summary.prices).toBe(
      prices,
    );
  });
});
