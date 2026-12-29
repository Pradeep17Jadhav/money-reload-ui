import type { PortfolioSummary } from "@/types/StockTypes";
import type { FundPortfolioSummary } from "@/types/MutualFundTypes";
import type { GoldTotals } from "@/types/GoldTypes";
import type { PfAccount } from "@/types/ProvidentFundTypes";
import { MAX_PAGE_LIMIT } from "@/constants/records";
import type { AuthRequestMethod } from "@/services/apiClient.types";
import type {
  Bank,
  Card,
  CardBill,
  CardStatement,
  UnregisteredSpend,
  Contact,
  Merchant,
  CardBillsSummary,
  CardsSummary,
  Expense,
  ExpensesSummary,
  Goal,
  GoalsSummary,
  Income,
  IncomesSummary,
  Investment,
  ListQuery,
  ListResponse,
  Loan,
  LoansSummary,
  TagCategory,
} from "@/types/FinanceTypes";

/**
 * The four resources differ only in their path, their single-record key and
 * their field list, so they share one set of transport functions.
 *
 * The request function is injected rather than imported, which keeps this layer
 * free of React and makes it trivially testable. `AuthContext` supplies an
 * implementation that attaches the access token, refreshes once on expiry and
 * signs the user out when the session is gone.
 */
export type AuthedRequest = <TData>(
  path: string,
  options?: { method?: AuthRequestMethod; body?: unknown }
) => Promise<TData>;

/**
 * Path segment per resource, each including the leading slash. Note `/incomes`
 * and `/expenses` are plural, and the summary route hangs off the collection
 * path rather than being a separate root.
 */
export const RECORD_PATHS = {
  loans: "/loans",
  incomes: "/incomes",
  expenses: "/expenses",
  goals: "/goals",
  investments: "/investments",
  cards: "/cards",
  banks: "/banks",
  merchants: "/merchants",
  contacts: "/contacts",
  recurringItems: "/recurring-items",
  recurringPayments: "/recurring-payments",
  transactions: "/transactions",
  tags: "/tags",
} as const;

export type ResourceKey = keyof typeof RECORD_PATHS;

const toSearchParams = (query: ListQuery = {}): string => {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    // Repeatable filters are sent as repeated keys: `category=a&category=b`.
    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
      continue;
    }

    params.append(key, String(value));
  }

  const search = params.toString();
  return search ? `?${search}` : "";
};

export const listRecords = async <TItem>(
  request: AuthedRequest,
  resource: ResourceKey,
  query: ListQuery = {}
): Promise<ListResponse<TItem>> => {
  // Every list response nests the array under `items`, never under a
  // resource-named key. An empty result is `items: []`, never null.
  const first = await request<ListResponse<TItem>>(
    `${RECORD_PATHS[resource]}${toSearchParams(query)}`
  );

  // A caller that asks for the largest page and names no page wants *every* record — totals,
  // instalment matching and the recurring view all read the list this way. The API caps a page
  // at MAX_PAGE_LIMIT, so stopping after the first page silently dropped everything past the
  // 100th record and under-reported every total built from it.
  if (query.page !== undefined || query.limit !== MAX_PAGE_LIMIT || !first.meta?.hasNextPage) {
    return first;
  }

  const items = [...first.items];
  let meta = first.meta;
  let page = 1;

  while (meta.hasNextPage && page < MAX_AUTO_PAGES) {
    page += 1;
    const next = await request<ListResponse<TItem>>(
      `${RECORD_PATHS[resource]}${toSearchParams({ ...query, page })}`
    );
    items.push(...next.items);
    meta = next.meta;
  }

  return { items, meta };
};

/** Upper bound on pages fetched for an "every record" read: 50 × 100 = 5,000 records. */
const MAX_AUTO_PAGES = 50;

/** Single endpoints use a resource-named key, which differs from `items` above. */
export const getSummary = async <TSummary>(
  request: AuthedRequest,
  resource: ResourceKey,
  query: ListQuery = {}
): Promise<TSummary> => request<TSummary>(`${RECORD_PATHS[resource]}/summary${toSearchParams(query)}`);

export const getRecord = async <TRecord>(
  request: AuthedRequest,
  resource: ResourceKey,
  id: string
): Promise<TRecord> => request<TRecord>(`${RECORD_PATHS[resource]}/${id}`);

export const createRecord = async <TRecord, TPayload>(
  request: AuthedRequest,
  resource: ResourceKey,
  payload: TPayload
): Promise<TRecord> =>
  request<TRecord>(RECORD_PATHS[resource], { method: "POST", body: payload });

/**
 * Partial update. The payload must carry only the fields that changed: omitted
 * fields are left untouched, and any key outside the contract is rejected.
 */
export const updateRecord = async <TRecord, TPayload>(
  request: AuthedRequest,
  resource: ResourceKey,
  id: string,
  payload: TPayload
): Promise<TRecord> =>
  request<TRecord>(`${RECORD_PATHS[resource]}/${id}`, { method: "PATCH", body: payload });

/** Soft delete. Returns 204 with an empty body. */
export const removeRecord = async (
  request: AuthedRequest,
  resource: ResourceKey,
  id: string
): Promise<void> => {
  await request<void>(`${RECORD_PATHS[resource]}/${id}`, { method: "DELETE" });
};

/**
 * Strips `undefined` so an absent optional is never sent as a key at all. The
 * request bodies are strict, so a key the contract does not list is a rejection
 * rather than something to ignore.
 */
export const compactPayload = <TPayload extends object>(payload: TPayload): TPayload =>
  Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  ) as TPayload;

/**
 * The create and update helpers take the payload as the generic form built it:
 * a `Record` whose keys are exactly the fields the user filled in.
 *
 * `CreateLoanPayload` and friends document the exact shape the API expects and
 * are what the field configs are validated against. Type safety at this boundary
 * is enforced by `validateForm` before submitting and by the API's strict
 * validation afterwards, not by a cast.
 */
export const listLoans = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Loan>(request, "loans", query);

export const listInvestments = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Investment>(request, "investments", query);

/**
 * Everything the investments page reads, in one request: the holdings (only the fields its
 * projection uses, `total` counts all of them) and the stock and fund summaries.
 */
export type InvestmentsOverview = {
  investments: Investment[];
  total: number;
  stocks: { summary: PortfolioSummary };
  funds: { summary: FundPortfolioSummary };
  /** Missing from a server that is older than these two. */
  gold?: { summary: GoldTotals };
  providentFund?: Pick<PfAccount, "summary" | "monthly">;
};

export const getInvestmentsOverview = (request: AuthedRequest) =>
  request<InvestmentsOverview>("/investments/overview");

export const createInvestment = (
  request: AuthedRequest,
  payload: Record<string, unknown>
) =>
  createRecord<Investment, Record<string, unknown>>(
    request,
    "investments",
    compactPayload(payload)
  );

export const updateInvestment = (
  request: AuthedRequest,
  id: string,
  payload: Record<string, unknown>
) =>
  updateRecord<Investment, Record<string, unknown>>(
    request,
    "investments",
    id,
    compactPayload(payload)
  );

export const deleteInvestment = (request: AuthedRequest, id: string) =>
  removeRecord(request, "investments", id);

export const getLoansSummary = (request: AuthedRequest, query?: ListQuery) =>
  getSummary<LoansSummary>(request, "loans", query);

export const createLoan = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Loan, Record<string, unknown>>(request, "loans", compactPayload(payload));

export const updateLoan = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Loan, Record<string, unknown>>(request, "loans", id, compactPayload(payload));

export const deleteLoan = (request: AuthedRequest, id: string) =>
  removeRecord(request, "loans", id);

export const listIncomes = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Income>(request, "incomes", query);

export const getIncomesSummary = (request: AuthedRequest, query?: ListQuery) =>
  getSummary<IncomesSummary>(request, "incomes", query);

export const createIncome = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Income, Record<string, unknown>>(request, "incomes", compactPayload(payload));

export const updateIncome = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Income, Record<string, unknown>>(request, "incomes", id, compactPayload(payload));

export const deleteIncome = (request: AuthedRequest, id: string) =>
  removeRecord(request, "incomes", id);

export const listExpenses = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Expense>(request, "expenses", query);

export const getExpensesSummary = (request: AuthedRequest, query?: ListQuery) =>
  getSummary<ExpensesSummary>(request, "expenses", query);

export const createExpense = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Expense, Record<string, unknown>>(request, "expenses", compactPayload(payload));

export const updateExpense = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Expense, Record<string, unknown>>(request, "expenses", id, compactPayload(payload));

export const deleteExpense = (request: AuthedRequest, id: string) =>
  removeRecord(request, "expenses", id);

export const listGoals = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Goal>(request, "goals", query);

export const getGoalsSummary = (request: AuthedRequest, query?: ListQuery) =>
  getSummary<GoalsSummary>(request, "goals", query);

export const createGoal = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Goal, Record<string, unknown>>(request, "goals", compactPayload(payload));

export const updateGoal = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Goal, Record<string, unknown>>(request, "goals", id, compactPayload(payload));

export const deleteGoal = (request: AuthedRequest, id: string) =>
  removeRecord(request, "goals", id);

export const listCards = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Card>(request, "cards", query);

export const getCardsSummary = (request: AuthedRequest, query?: ListQuery) =>
  getSummary<CardsSummary>(request, "cards", query);

export const createCard = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Card, Record<string, unknown>>(request, "cards", compactPayload(payload));

export const updateCard = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Card, Record<string, unknown>>(request, "cards", id, compactPayload(payload));

export const deleteCard = (request: AuthedRequest, id: string) =>
  removeRecord(request, "cards", id);

/* ---------------------------------------------------------------------------------------------
 * Card bills
 *
 * Nested under the card they belong to, because a bill cannot be reached without its card —
 * and the API checks ownership of that card before it looks at the bill.
 * ------------------------------------------------------------------------------------------- */

const cardBillsPath = (cardId: string, billId?: string): string =>
  `/cards/${cardId}/bills${billId ? `/${billId}` : ""}`;

export const listCardBills = (
  request: AuthedRequest,
  cardId: string,
  query: ListQuery = {}
): Promise<ListResponse<CardBill>> =>
  request<ListResponse<CardBill>>(`${cardBillsPath(cardId)}${toSearchParams(query)}`);

/**
 * The month summary lives at `/cards/bills/summary`, not under a card, so it cannot use the
 * generic `getSummary` helper — that appends `/summary` to a collection path.
 */
export const getCardBillsSummary = (
  request: AuthedRequest,
  query: ListQuery = {}
): Promise<CardBillsSummary> =>
  request<CardBillsSummary>(`/cards/bills/summary${toSearchParams(query)}`);

export const listCardStatements = (
  request: AuthedRequest,
  cardId: string
): Promise<{ statements: CardStatement[] }> =>
  request<{ statements: CardStatement[] }>(`/cards/${cardId}/statements`);

export const getUnregisteredSpend = (
  request: AuthedRequest,
  query: ListQuery = {}
): Promise<UnregisteredSpend> =>
  request<UnregisteredSpend>(`/cards/unregistered-spend${toSearchParams(query)}`);

export const createCardBill = (
  request: AuthedRequest,
  cardId: string,
  payload: Record<string, unknown>
): Promise<CardBill> =>
  request<CardBill>(cardBillsPath(cardId), {
    method: "POST",
    body: compactPayload(payload),
  });

export const updateCardBill = (
  request: AuthedRequest,
  cardId: string,
  billId: string,
  payload: Record<string, unknown>
): Promise<CardBill> =>
  request<CardBill>(cardBillsPath(cardId, billId), {
    method: "PATCH",
    body: compactPayload(payload),
  });

export const deleteCardBill = async (
  request: AuthedRequest,
  cardId: string,
  billId: string
): Promise<void> => {
  await request<void>(cardBillsPath(cardId, billId), { method: "DELETE" });
};

/* ---------------------------------------------------------------------------------------------
 * Banks / merchants / contacts (simple CRUD over RECORD_PATHS)
 * ------------------------------------------------------------------------------------------- */
export const listBanks = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Bank>(request, "banks", query);
export const getBank = (request: AuthedRequest, id: string) =>
  getRecord<Bank>(request, "banks", id);
export const createBank = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Bank, Record<string, unknown>>(request, "banks", compactPayload(payload));
export const updateBank = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Bank, Record<string, unknown>>(request, "banks", id, compactPayload(payload));
export const deleteBank = (request: AuthedRequest, id: string) =>
  removeRecord(request, "banks", id);

export const listMerchants = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Merchant>(request, "merchants", query);
export const getMerchant = (request: AuthedRequest, id: string) =>
  getRecord<Merchant>(request, "merchants", id);
export const createMerchant = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Merchant, Record<string, unknown>>(request, "merchants", compactPayload(payload));
export const updateMerchant = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Merchant, Record<string, unknown>>(request, "merchants", id, compactPayload(payload));
export const deleteMerchant = (request: AuthedRequest, id: string) =>
  removeRecord(request, "merchants", id);

export const listContacts = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<Contact>(request, "contacts", query);
export const getContact = (request: AuthedRequest, id: string) =>
  getRecord<Contact>(request, "contacts", id);
export const createContact = (request: AuthedRequest, payload: Record<string, unknown>) =>
  createRecord<Contact, Record<string, unknown>>(request, "contacts", compactPayload(payload));
export const updateContact = (request: AuthedRequest, id: string, payload: Record<string, unknown>) =>
  updateRecord<Contact, Record<string, unknown>>(request, "contacts", id, compactPayload(payload));
export const deleteContact = (request: AuthedRequest, id: string) =>
  removeRecord(request, "contacts", id);

export const listTags = (request: AuthedRequest, query?: ListQuery) =>
  listRecords<TagCategory>(request, "tags", query);