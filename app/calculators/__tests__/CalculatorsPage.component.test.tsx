import { render, screen } from "@testing-library/react";
import CalculatorsPage from "@/app/calculators/CalculatorsPage";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const tiles = [
  {
    label: "SIP Calculator",
    path: "/sip-calculator",
    description: "Plan monthly investments",
  },
  {
    label: "FD Calculator",
    path: "/fd-calculator",
  },
];

const mockGetConfig = jest.fn();

jest.mock("@/helpers/config", () => ({
  getConfig: (...args: unknown[]) => mockGetConfig(...args),
}));

describe("CalculatorsPage component", () => {
  beforeEach(() => {
    mockGetConfig.mockResolvedValue({ homePage: { calculatorTiles: tiles } });
  });

  it("renders the heading and every configured calculator link", async () => {
    render(await CalculatorsPage());

    expect(
      screen.getByRole("heading", { name: /our finance calculators/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /SIP Calculator/ }),
    ).toHaveAttribute("href", "/sip-calculator");
    expect(screen.getByRole("link", { name: /FD Calculator/ })).toHaveAttribute(
      "href",
      "/fd-calculator",
    );
    expect(screen.getByText("Plan monthly investments")).toBeInTheDocument();
    // Configured copy wins; a known calculator without config copy still gets a short hint.
    expect(
      screen.getByText("Check fixed deposit maturity and interest."),
    ).toBeInTheDocument();
  });

  it("still lists the built-in calculators when the config has no tiles", async () => {
    mockGetConfig.mockResolvedValue({});

    render(await CalculatorsPage());

    expect(
      screen.getByRole("heading", { name: /our finance calculators/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /PPF Calculator/ }),
    ).toHaveAttribute("href", "/ppf-calculator");
  });

  it("still lists the built-in calculators when the remote config cannot be loaded", async () => {
    mockGetConfig.mockRejectedValue(new Error("Failed to load config"));
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    render(await CalculatorsPage());

    expect(
      screen.getByRole("heading", { name: /our finance calculators/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /PPF Calculator/ }),
    ).toHaveAttribute("href", "/ppf-calculator");
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
