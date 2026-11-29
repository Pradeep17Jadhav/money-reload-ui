import {
  createIncomeTaxCalculation,
  getIncomeTaxCalculationsByIds,
  listIncomeTaxCalculations,
} from "@/services/incomeTax/calculations";
import type { AuthedRequest } from "@/services/finance/records";
import type {
  CreateIncomeTaxCalculationPayload,
  IncomeTaxCalculationResponse,
} from "@/types/IncomeTax/CalculationTypes";

/** Records what the service asked the network for, the same shape as the loan-service suite. */
const createRequest = (items: IncomeTaxCalculationResponse[] = []) => {
  const calls: { path: string; method?: string; body?: unknown }[] = [];

  const request = (async <TData,>(
    path: string,
    options?: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown }
  ): Promise<TData> => {
    calls.push({ path, method: options?.method, body: options?.body });

    return {
      items,
      meta: {
        page: 1,
        limit: 100,
        total: items.length,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
      calculation: saved("created"),
    } as TData;
  }) as AuthedRequest;

  return { request, calls };
};

/** The wire response before `withAdditionalIncome` normalises it. */
const saved = (id: string) => ({
  id,
  name: `Scenario ${id}`,
  description: null,
  assessmentYear: "2026-27",
  financialYear: "2025-26",
  regime: "OLD" as const,
  annualIncome: 15_000_000,
  useStandardDeduction: true,
  createdAt: "2026-10-07T08:13:49.103Z",
  updatedAt: "2026-10-07T08:13:49.103Z",
});

const payload: CreateIncomeTaxCalculationPayload = {
  name: "FY25-26 salaried",
  description: null,
  assessmentYear: "2026-27",
  financialYear: "2025-26",
  regime: "NEW",
  annualIncome: 15_000_000,
  useStandardDeduction: true,
  additionalIncome: [{ source: "Freelance", amount: 1_000_000 }],
};

describe("income-tax calculations service", () => {
  describe("list", () => {
    it("reads the collection newest first, with no explicit method", async () => {
      const { request, calls } = createRequest();

      await listIncomeTaxCalculations(request);

      expect(calls[0].path).toBe(
        "/income-tax-calculations?limit=100&sort=-createdAt"
      );
      expect(calls[0].method).toBeUndefined();
    });

    it("passes the server's meta through untouched", async () => {
      const { request } = createRequest([saved("a")]);

      const result = await listIncomeTaxCalculations(request);

      expect(result.items).toHaveLength(1);
      expect(result.meta).toEqual({
        page: 1,
        limit: 100,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });

    it("normalises a missing additional-income list on every item", async () => {
      const { request } = createRequest([
        saved("a"),
        { ...saved("b"), additionalIncome: [{ source: "Rent", amount: 500_000 }] },
      ]);

      const result = await listIncomeTaxCalculations(request);

      expect(result.items[0].additionalIncome).toEqual([]);
      expect(result.items[1].additionalIncome).toEqual([
        { source: "Rent", amount: 500_000 },
      ]);
    });
  });

  describe("create", () => {
    it("posts the payload to the collection unaltered", async () => {
      const { request, calls } = createRequest();

      await createIncomeTaxCalculation(request, payload);

      expect(calls[0].path).toBe("/income-tax-calculations");
      expect(calls[0].method).toBe("POST");
      expect(calls[0].body).toEqual(payload);
    });

    it("normalises the returned scenario", async () => {
      const { request } = createRequest();

      const result = await createIncomeTaxCalculation(request, payload);

      expect(result.calculation.id).toBe("created");
      expect(result.calculation.additionalIncome).toEqual([]);
    });
  });

  describe("getIncomeTaxCalculationsByIds", () => {
    it("asks for every id in one encoded request, limited to the ids asked for", async () => {
      const { request, calls } = createRequest([saved("a"), saved("b")]);

      await getIncomeTaxCalculationsByIds(request, ["a", "b"]);

      expect(calls).toHaveLength(1);
      expect(calls[0].path).toBe(
        "/income-tax-calculations?ids=a%2Cb&limit=2"
      );
    });

    it("keys the result by id, normalising each scenario", async () => {
      const { request } = createRequest([
        saved("a"),
        { ...saved("b"), additionalIncome: [{ source: "Rent", amount: 500_000 }] },
      ]);

      const result = await getIncomeTaxCalculationsByIds(request, ["a", "b"]);

      expect(Object.keys(result)).toEqual(["a", "b"]);
      expect(result.a.name).toBe("Scenario a");
      expect(result.a.additionalIncome).toEqual([]);
      expect(result.b.additionalIncome).toHaveLength(1);
    });

    it("de-duplicates, so one scenario imported twice is only fetched once", async () => {
      const { request, calls } = createRequest([saved("a")]);

      await getIncomeTaxCalculationsByIds(request, ["a", "a", "a"]);

      expect(calls[0].path).toBe("/income-tax-calculations?ids=a&limit=1");
    });

    it("ignores blank ids rather than asking for an empty one", async () => {
      const { request, calls } = createRequest([saved("a")]);

      const result = await getIncomeTaxCalculationsByIds(request, ["", "a", ""]);

      expect(Object.keys(result)).toEqual(["a"]);
      expect(calls[0].path).toBe("/income-tax-calculations?ids=a&limit=1");
    });

    it("makes no request at all for an empty or all-blank list", async () => {
      const { request, calls } = createRequest();

      expect(await getIncomeTaxCalculationsByIds(request, [])).toEqual({});
      expect(await getIncomeTaxCalculationsByIds(request, ["", ""])).toEqual({});
      expect(calls).toHaveLength(0);
    });
  });
});
