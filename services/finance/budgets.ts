import type { AuthedRequest } from "@/services/finance/records";
import type { Budget, BudgetList } from "@/types/BudgetTypes";

/** Transport for `/budgets`. A save answers with every budget. */

export const listBudgets = (request: AuthedRequest) => request<BudgetList>("/budgets");

/** Saves the budget that starts in `body.month`, in place of one that starts there already. */
export const saveBudget = (request: AuthedRequest, body: Budget) =>
  request<BudgetList>("/budgets", { method: "POST", body });

export const deleteBudget = (request: AuthedRequest, month: string) =>
  request<void>(`/budgets/${encodeURIComponent(month)}`, { method: "DELETE" });
