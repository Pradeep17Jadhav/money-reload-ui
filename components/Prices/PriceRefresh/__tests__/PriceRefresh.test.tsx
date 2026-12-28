import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PriceRefresh from "@/components/Prices/PriceRefresh/PriceRefresh";
import type { PriceStatus } from "@/types/PriceTypes";

const FETCHED = "2026-12-28T09:00:00.000Z";
const NOW = Date.parse("2026-12-28T10:00:00.000Z");

const status = (
  refresh: PriceStatus["refresh"],
  fetchedAt: string | null = FETCHED,
): PriceStatus => ({ fetchedAt, refresh });

const BUTTON = /refresh prices/i;

describe("PriceRefresh", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("shows nothing until the server's status arrives", () => {
    const { container } = render(
      <PriceRefresh status={undefined} onRefresh={jest.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("shows the button when the server allows a refresh, and refreshes on click", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onRefresh = jest.fn().mockResolvedValue(undefined);
    render(
      <PriceRefresh
        status={status({ allowed: true, nextAllowedAt: null })}
        onRefresh={onRefresh}
      />,
    );

    await user.click(screen.getByRole("button", { name: BUTTON }));

    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("hides the button and says when a refresh is allowed while the server refuses one", () => {
    render(
      <PriceRefresh
        status={status({
          allowed: false,
          nextAllowedAt: "2026-12-28T11:00:00.000Z",
        })}
        onRefresh={jest.fn()}
      />,
    );

    expect(screen.queryByRole("button", { name: BUTTON })).toBeNull();
    expect(screen.getByTestId("price-refresh-next")).toHaveTextContent(
      "Prices can be refreshed from",
    );
  });

  it("shows the button without a reload once the server's next-allowed time passes", () => {
    render(
      <PriceRefresh
        status={status({
          allowed: false,
          nextAllowedAt: "2026-12-28T10:00:05.000Z",
        })}
        onRefresh={jest.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: BUTTON })).toBeNull();

    act(() => {
      jest.advanceTimersByTime(5_000);
    });

    expect(screen.getByRole("button", { name: BUTTON })).toBeInTheDocument();
  });

  it("shows the button at once when nothing has ever been fetched", () => {
    render(
      <PriceRefresh
        status={status({ allowed: true, nextAllowedAt: null }, null)}
        onRefresh={jest.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: BUTTON })).toBeInTheDocument();
  });

  it("disables the button while the refresh runs", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    let finish: () => void = () => undefined;
    const onRefresh = jest.fn(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    render(
      <PriceRefresh
        status={status({ allowed: true, nextAllowedAt: null })}
        onRefresh={onRefresh}
      />,
    );

    await user.click(screen.getByRole("button", { name: BUTTON }));

    expect(screen.getByRole("button", { name: /refreshing/i })).toBeDisabled();
    await act(async () => finish());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: BUTTON })).toBeEnabled(),
    );
  });

  it("reports a failed refresh and keeps the button for another try", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onRefresh = jest.fn().mockRejectedValue(new Error("feed down"));
    render(
      <PriceRefresh
        status={status({ allowed: true, nextAllowedAt: null })}
        onRefresh={onRefresh}
      />,
    );

    await user.click(screen.getByRole("button", { name: BUTTON }));

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: BUTTON })).toBeEnabled();
  });
});
