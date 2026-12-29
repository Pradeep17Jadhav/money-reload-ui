import type { AuthedRequest } from "@/services/finance/records";
import type {
  Salary,
  SalaryBonusPayload,
  SalaryList,
  SalaryPayload,
  SalaryRevisionPayload,
} from "@/types/SalaryTypes";

/** Transport for `/salaries`. Every write answers with the whole salary, worked out again. */

type SalaryAnswer = { salary: Salary };

const path = (id: string, ...rest: string[]) =>
  ["/salaries", ...[id, ...rest].map(encodeURIComponent)].join("/");

export const getSalaries = (request: AuthedRequest) => request<SalaryList>("/salaries");

export const createSalary = (request: AuthedRequest, body: SalaryPayload) =>
  request<SalaryAnswer>("/salaries", { method: "POST", body });

export const updateSalary = (
  request: AuthedRequest,
  id: string,
  body: Partial<Omit<SalaryPayload, "financialYear">>,
) => request<SalaryAnswer>(path(id), { method: "PATCH", body });

export const deleteSalary = (request: AuthedRequest, id: string) =>
  request<void>(path(id), { method: "DELETE" });

/** Starts the next financial year on the pay this one ended with. */
export const carrySalaryForward = (request: AuthedRequest, id: string) =>
  request<SalaryAnswer>(path(id, "carry-forward"), { method: "POST" });

/** Adds a change of salary, or replaces the one with `entryId`. */
export const saveSalaryRevision = (
  request: AuthedRequest,
  id: string,
  body: SalaryRevisionPayload,
  entryId?: string,
) =>
  entryId
    ? request<SalaryAnswer>(path(id, "revisions", entryId), { method: "PATCH", body })
    : request<SalaryAnswer>(path(id, "revisions"), { method: "POST", body });

export const deleteSalaryRevision = (request: AuthedRequest, id: string, entryId: string) =>
  request<SalaryAnswer>(path(id, "revisions", entryId), { method: "DELETE" });

/** Adds a bonus, or replaces the one with `entryId`. */
export const saveSalaryBonus = (
  request: AuthedRequest,
  id: string,
  body: SalaryBonusPayload,
  entryId?: string,
) =>
  entryId
    ? request<SalaryAnswer>(path(id, "bonuses", entryId), { method: "PATCH", body })
    : request<SalaryAnswer>(path(id, "bonuses"), { method: "POST", body });

export const deleteSalaryBonus = (request: AuthedRequest, id: string, entryId: string) =>
  request<SalaryAnswer>(path(id, "bonuses", entryId), { method: "DELETE" });
