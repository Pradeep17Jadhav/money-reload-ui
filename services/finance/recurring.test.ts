import {
  createRecurringItem,
  createRecurringPayment,
  getRecurringItem,
  updateRecurringItem,
} from "@/services/finance/recurring";
import type { AuthedRequest } from "@/services/finance/records";

/** Answers as the API does: the record sits under its own name. */
const answering = (data: unknown) =>
  (async () => data) as unknown as AuthedRequest;

describe("recurring items service", () => {
  const recurringItem = { id: "r1", title: "Rent" };

  it("hands back the item itself, not the answer around it", async () => {
    const request = answering({ recurringItem });

    await expect(getRecurringItem(request, "r1")).resolves.toEqual(recurringItem);
    await expect(
      createRecurringItem(request, { title: "Rent" } as never),
    ).resolves.toEqual(recurringItem);
    await expect(
      updateRecurringItem(request, "r1", { title: "Rent" } as never),
    ).resolves.toEqual(recurringItem);
  });

  it("hands back the payment itself", async () => {
    const recurringPayment = { id: "p1", amount: 100 };

    await expect(
      createRecurringPayment(answering({ recurringPayment }), "r1", {
        amount: 100,
      } as never),
    ).resolves.toEqual(recurringPayment);
  });
});
