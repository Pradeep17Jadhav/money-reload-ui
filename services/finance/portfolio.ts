import type { AuthedRequest } from "@/services/finance/records";
import type { InvestmentHistory } from "@/types/HistoryTypes";
import type {
  CapitalGainsReport,
  HistoryRange,
  PortfolioHistory,
  PortfolioOverview,
} from "@/types/PortfolioTypes";

/** Transport for `/portfolio`: read-only views across stocks and mutual funds. */

export const getPortfolioOverview = (request: AuthedRequest) =>
  request<PortfolioOverview>("/portfolio/overview");

export const getCapitalGains = (request: AuthedRequest) =>
  request<CapitalGainsReport>("/portfolio/capital-gains");

export const getPortfolioHistory = (
  request: AuthedRequest,
  range: HistoryRange,
) => request<PortfolioHistory>(`/portfolio/history?range=${range}`);

/** What stocks, funds, gold and the PF were worth over a range. No provider call. */
export const getInvestmentHistory = (request: AuthedRequest, range: HistoryRange) =>
  request<InvestmentHistory>(`/investments/history?range=${range}`);
