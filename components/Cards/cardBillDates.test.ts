import { canHaveBills, deriveBillDates } from "@/components/Cards/cardBillDates";
import { CardStatus, CardType } from "@/types/FinanceTypes";
import type { Card } from "@/types/FinanceTypes";

const card = (overrides: Partial<Card> = {}): Card => ({
  id: "card-1",
  deletedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  title: "Regalia",
  cardType: CardType.CREDIT,
  bankName: "HDFC",
  bankId: "bank-1",
  last4: "1234",
  maskedNumber: "**** **** **** 1234",
  expiryMonth: 8,
  expiryYear: 2029,
  expiry: "08/29",
  billGenerationDay: 25,
  billDueDay: 5,
  upiEnabled: false,
  creditLimit: 500_000,
  status: CardStatus.ACTIVE,
  notes: null,
  ...overrides,
});

describe("deriveBillDates", () => {
  it("keeps the due date in the same month when it is after generation", () => {
    expect(deriveBillDates("2026-05", 5, 25)).toEqual({
      generationDate: "2026-05-05",
      dueDate: "2026-05-25",
    });
  });

  it.each([
    ["2026-05", 25, 25, "2026-05-25", "2026-06-25"],
    ["2026-05", 25, 5, "2026-05-25", "2026-06-05"],
    ["2026-12", 25, 5, "2026-12-25", "2027-01-05"],
  ])(
    "rolls %s into the next month for generation %i and due %i",
    (month, generationDay, dueDay, generationDate, dueDate) => {
      expect(deriveBillDates(month, generationDay, dueDay)).toEqual({
        generationDate,
        dueDate,
      });
    }
  );

  it("rolls over the year even in the last month of a leap year", () => {
    expect(deriveBillDates("2024-12", 28, 1)).toEqual({
      generationDate: "2024-12-28",
      dueDate: "2025-01-01",
    });
  });

  it("clamps a day the month cannot hold", () => {
    expect(deriveBillDates("2026-01", 31, 31)).toEqual({
      generationDate: "2026-01-31",
      dueDate: "2026-02-28",
    });
    expect(deriveBillDates("2024-01", 31, 31)).toEqual({
      generationDate: "2024-01-31",
      dueDate: "2024-02-29",
    });
    expect(deriveBillDates("2026-04", 30, 15)).toEqual({
      generationDate: "2026-04-30",
      dueDate: "2026-05-15",
    });
  });

  it.each([
    ["", 25, 5],
    ["2026-1", 25, 5],
    ["2026-13", 25, 5],
    ["not-a-month", 25, 5],
    ["2026-05-01", 25, 5],
    ["2026-05", null, 5],
    ["2026-05", 25, null],
  ])("has no dates for invalid input %j / %j / %j", (month, generationDay, dueDay) => {
    expect(deriveBillDates(month, generationDay, dueDay)).toBeNull();
  });
});

describe("canHaveBills", () => {
  it("is true only for a credit card with both cycle days recorded", () => {
    expect(canHaveBills(card())).toBe(true);
  });

  it.each([
    ["no card", null],
    ["debit card", card({ cardType: CardType.DEBIT })],
    ["no generation day", card({ billGenerationDay: null })],
    ["no due day", card({ billDueDay: null })],
  ])("is false for %s", (_label, candidate) => {
    expect(canHaveBills(candidate as Card | null)).toBe(false);
  });
});
