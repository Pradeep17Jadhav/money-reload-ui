import { getCalculationsByIds } from "@/services/loan/calculations";
import { getIncomeTaxCalculationsByIds } from "@/services/incomeTax/calculations";
import type { AuthedRequest } from "@/services/finance/records";
import { CalculationType } from "@/types/Loan/CalculationTypes";

/** Records what the service asked the network for, like the per-service suites. */
const requestReturning = (items: unknown[]) => {
  const calls: string[] = [];
  const request = (async <TData,>(path: string): Promise<TData> => {
    calls.push(path);
    return { items, meta: {} } as TData;
  }) as AuthedRequest;

  return { request, calls };
};

const loanItem = {
  id: "a",
  name: "Plan a",
  description: null,
  calculationType: CalculationType.HOME,
  currency: "INR",
  loan: {
    loanAmount: 1000,
    rateOfInterest: 8,
    tenure: { years: 1, months: 0 },
    startMonth: "2026-10",
  },
  prepayments: [],
  monthChanges: [],
  createdAt: "2026-10-07T08:13:49.103Z",
  updatedAt: "2026-10-07T08:13:49.103Z",
};

/** The wire response before income-tax normalisation adds `additionalIncome`. */
const taxItem = {
  id: "a",
  name: "Scenario a",
  description: null,
  assessmentYear: "2026-27",
  financialYear: "2025-26",
  regime: "OLD" as const,
  annualIncome: 15_000_000,
  useStandardDeduction: true,
  createdAt: "2026-10-07T08:13:49.103Z",
  updatedAt: "2026-10-07T08:13:49.103Z",
};

type ByIdsCase = {
  service: string;
  fetch: (request: AuthedRequest, ids: string[]) => Promise<Record<string, { name: string }>>;
  ids: string[];
  items: unknown[];
  expectPath: (path: string) => void;
};

const cases: ByIdsCase[] = [
  {
    service: "loan calculations",
    fetch: (request, ids) => getCalculationsByIds(request, ids),
    ids: ["", "a"],
    items: [loanItem],
    expectPath: (path) => expect(path).toContain("ids=a&"),
  },
  {
    service: "income-tax calculations",
    fetch: (request, ids) => getIncomeTaxCalculationsByIds(request, ids),
    ids: ["", "a", ""],
    items: [taxItem],
    expectPath: (path) => expect(path).toBe("/income-tax-calculations?ids=a&limit=1"),
  },
];

describe.each(cases)("$service by ids", ({ fetch, ids, items, expectPath }) => {
  it("ignores blank ids rather than asking for an empty one", async () => {
    const { request, calls } = requestReturning(items);

    const result = await fetch(request, ids);

    expect(Object.keys(result)).toEqual(["a"]);
    expect(calls).toHaveLength(1);
    expectPath(calls[0]);
  });
});
