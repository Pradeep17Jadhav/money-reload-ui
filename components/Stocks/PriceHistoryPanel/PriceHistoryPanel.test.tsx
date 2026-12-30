import { render, screen } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import PriceHistoryPanel from "./PriceHistoryPanel";
import { getStockHistory } from "@/services/finance/stocks";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/finance/stocks", () => ({ getStockHistory: jest.fn() }));

const mockHistory = getStockHistory as jest.Mock;
const authorisedRequest = jest.fn();

beforeEach(() => {
  (useAuth as unknown as jest.Mock).mockReturnValue({ authorisedRequest });
});

afterEach(() => jest.clearAllMocks());

describe("PriceHistoryPanel", () => {
  it("draws a year of closes with the average paid", async () => {
    mockHistory.mockResolvedValue({
      range: "1y",
      points: [
        { date: "2026-01-05", close: 120_000 },
        { date: "2026-01-12", close: 130_000 },
      ],
    });

    render(<PriceHistoryPanel id="a1" symbol="TCS" averagePrice={125_000} />);

    expect(
      await screen.findByRole("group", {
        name: /TCS closing price over time/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Your average")).toBeInTheDocument();
    expect(mockHistory).toHaveBeenCalledWith(authorisedRequest, "a1", "1y");
  });

  it("says when there are no past prices yet", async () => {
    mockHistory.mockResolvedValue({ range: "1y", points: [] });

    render(<PriceHistoryPanel id="b2" symbol="INFY" averagePrice={null} />);

    expect(await screen.findByText(/No past prices yet/)).toBeInTheDocument();
  });
});
