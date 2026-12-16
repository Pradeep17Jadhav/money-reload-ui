import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SplitDialog from "@/components/Stocks/SplitDialog/SplitDialog";
import { useAuth } from "@/contexts/authContext";
import { splitStockHolding } from "@/services/finance/stocks";
import type { StockHolding } from "@/types/StockTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/finance/stocks", () => ({
  splitStockHolding: jest.fn(),
}));

const mockSplit = splitStockHolding as jest.Mock;
const request = jest.fn();

const holding = {
  id: "h1",
  symbol: "INFY",
  exchange: "NSE",
  figures: { quantity: 10 },
} as unknown as StockHolding;

describe("SplitDialog", () => {
  beforeEach(() => {
    (useAuth as unknown as jest.Mock).mockReturnValue({
      authorisedRequest: request,
    });
    mockSplit.mockReset();
    mockSplit.mockResolvedValue({ holding, splitCount: 2 });
  });

  it("previews the new share count and can split both exchanges", async () => {
    const user = userEvent.setup();
    const onSplit = jest.fn();
    render(
      <SplitDialog
        holding={holding}
        open
        onClose={jest.fn()}
        onSplit={onSplit}
      />,
    );
    expect(screen.getByTestId("split-preview")).toHaveTextContent(
      "10 shares become 20.",
    );

    await user.click(screen.getByLabelText(/Also split INFY on BSE/));
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(mockSplit).toHaveBeenCalledWith(request, "h1", {
      from: 1,
      to: 2,
      allExchanges: true,
    });
    expect(onSplit).toHaveBeenCalledWith(holding);
  });
});
