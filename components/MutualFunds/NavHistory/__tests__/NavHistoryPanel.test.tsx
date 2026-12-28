import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NavHistoryPanel from "@/components/MutualFunds/NavHistory/NavHistoryPanel";
import { useAuth } from "@/contexts/authContext";
import { getSchemeSeries } from "@/services/finance/mutualFunds";
import type { SchemeSeries } from "@/types/MutualFundTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/finance/mutualFunds", () => ({
  getSchemeSeries: jest.fn(),
}));

/** The chart needs a browser layout; the panel's own states are what these tests cover. */
const chartProps: { labels: Date[]; values: number[] }[] = [];
jest.mock("uireload/components/line-chart", () => ({
  LineChart: (props: { labels: Date[]; series: { values: number[] }[] }) => {
    chartProps.push({
      labels: props.labels,
      values: props.series[0]?.values ?? [],
    });
    return <div data-testid="line-chart-stub" />;
  },
}));

const mockSeries = getSchemeSeries as jest.Mock;

const series = (
  schemeCode: string,
  points: SchemeSeries["points"],
  fetchedAt: string | null = "2026-12-28T09:00:00.000Z",
): SchemeSeries => ({
  schemeCode,
  name: "Flexi Cap Fund",
  category: "Equity",
  fetchedAt,
  points,
});

beforeEach(() => {
  (useAuth as unknown as jest.Mock).mockReturnValue({
    authorisedRequest: jest.fn(),
  });
  chartProps.length = 0;
});

afterEach(() => jest.clearAllMocks());

describe("NavHistoryPanel", () => {
  it("shows a loading state while the series is fetched", () => {
    mockSeries.mockReturnValue(new Promise(() => undefined));
    render(<NavHistoryPanel schemeCode="900001" />);

    expect(screen.getByText("Loading NAV history")).toBeInTheDocument();
  });

  it("says so when no history is stored", async () => {
    mockSeries.mockResolvedValue(series("900002", []));
    render(<NavHistoryPanel schemeCode="900002" />);

    expect(await screen.findByTestId("nav-history-empty")).toHaveTextContent(
      "No NAV history is stored for this fund yet.",
    );
    expect(screen.queryByTestId("nav-history-chart")).toBeNull();
  });

  it("reports a failed load when there is nothing to show", async () => {
    mockSeries.mockRejectedValue(new Error("feed down"));
    render(<NavHistoryPanel schemeCode="900003" />);

    expect(await screen.findByTestId("nav-history-empty")).toHaveTextContent(
      "NAV history could not be loaded.",
    );
  });

  it("shows the latest NAV for a single point, with no chart", async () => {
    mockSeries.mockResolvedValue(
      series("900004", [{ date: "2025-06-02", nav: 55.5 }]),
    );
    render(<NavHistoryPanel schemeCode="900004" />);

    expect(await screen.findByTestId("nav-history-single")).toHaveTextContent(
      "Latest NAV",
    );
    expect(screen.queryByTestId("nav-history-chart")).toBeNull();
  });

  it("charts the stored NAVs for the default range, without adding days", async () => {
    mockSeries.mockResolvedValue(
      series("900005", [
        { date: "2025-01-02", nav: 40 },
        { date: "2025-05-30", nav: 50 },
        { date: "2025-06-02", nav: 55 },
      ]),
    );
    render(<NavHistoryPanel schemeCode="900005" />);

    expect(await screen.findByTestId("nav-history-chart")).toBeInTheDocument();
    expect(chartProps.at(-1)?.values).toEqual([40, 50, 55]);
    expect(
      chartProps.at(-1)?.labels.map((d) => d.toISOString().slice(0, 10)),
    ).toEqual(["2025-01-02", "2025-05-30", "2025-06-02"]);
  });

  it("narrows the chart when a shorter range is chosen", async () => {
    mockSeries.mockResolvedValue(
      series("900006", [
        { date: "2025-01-02", nav: 40 },
        { date: "2025-05-30", nav: 50 },
        { date: "2025-06-02", nav: 55 },
      ]),
    );
    render(<NavHistoryPanel schemeCode="900006" />);
    await screen.findByTestId("nav-history-chart");

    await userEvent.click(screen.getByText("30D"));

    expect(chartProps.at(-1)?.values).toEqual([50, 55]);
  });
});
