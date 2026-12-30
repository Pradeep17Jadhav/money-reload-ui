import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TelegramPanel from "@/components/Profile/TelegramPanel/TelegramPanel";
import { useAuth } from "@/contexts/authContext";

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as unknown as jest.Mock;
const getTelegramLinks = jest.fn();
const createTelegramPairing = jest.fn();
const disconnectTelegramLink = jest.fn();

const link = {
  telegramUserId: "123456789",
  telegramUsername: " saver ",
  linkedAt: "2026-01-01T00:00:00.000Z",
  lastSeenAt: "2026-01-02T00:00:00.000Z",
  revokedAt: null,
};

const renderPanel = () => {
  const interact = userEvent.setup();
  render(<TelegramPanel />);
  return interact;
};

describe("TelegramPanel", () => {
  beforeEach(() => {
    cleanup();
    getTelegramLinks.mockReset().mockResolvedValue({ links: [] });
    createTelegramPairing.mockReset();
    disconnectTelegramLink.mockReset().mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue({
      authorisedRequest: jest.fn(),
      getTelegramLinks,
      createTelegramPairing,
      disconnectTelegramLink,
    });
  });

  it("loads the current links and renders the empty state", async () => {
    renderPanel();

    expect(await screen.findByTestId("telegram-empty")).toBeInTheDocument();
    expect(getTelegramLinks).toHaveBeenCalledTimes(1);
  });

  it("creates a one-time link and renders the deep link", async () => {
    createTelegramPairing.mockResolvedValue({
      token: "abcdefghijklmnopqrstuvwxyz12345678901234567890_",
      deepLink: "https://t.me/MoneyReloadBot?start=abc",
      expiresIn: 600,
      botUsername: "MoneyReloadBot",
    });
    const interact = renderPanel();

    await interact.click(screen.getByTestId("telegram-create"));

    const pairing = await screen.findByTestId("telegram-pairing");
    expect(pairing).toHaveTextContent("https://t.me/MoneyReloadBot?start=abc");
    expect(pairing).toHaveTextContent("expires in 600 seconds");
  });

  it("reflects an existing connection instead of inviting a first one", async () => {
    getTelegramLinks.mockResolvedValue({ links: [link] });
    renderPanel();

    await screen.findByTestId("telegram-active-links");

    expect(
      screen.queryByText(/Connect your MoneyReload account to Telegram/i)
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("telegram-create")).toHaveTextContent(
      /connect another telegram account/i
    );
    expect(screen.getByText(/already connected to telegram/i)).toBeInTheDocument();
  });

  it("disconnects only the selected Telegram identity and reloads", async () => {
    getTelegramLinks.mockResolvedValue({ links: [link] });
    const interact = renderPanel();

    await interact.click(
      await screen.findByTestId("telegram-disconnect-123456789"),
    );

    await waitFor(() => {
      expect(disconnectTelegramLink).toHaveBeenCalledWith("123456789");
    });
    expect(getTelegramLinks).toHaveBeenCalledTimes(2);
  });

  it("surfaces a failed pairing without clearing the panel", async () => {
    createTelegramPairing.mockRejectedValue(new Error("network"));
    const interact = renderPanel();

    await interact.click(screen.getByTestId("telegram-create"));

    expect(await screen.findByTestId("telegram-error")).toBeInTheDocument();
    expect(screen.getByTestId("telegram-empty")).toBeInTheDocument();
  });
});
