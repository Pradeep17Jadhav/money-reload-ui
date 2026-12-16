import { render, screen } from "@testing-library/react";
import CalculatorsPage, { buildHubTiles } from "@/app/calculators/CalculatorsPage";
import { CALCULATORS } from "@/constants/calculatorCatalog";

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

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const tiles = [
  {
    label: "SIP Calculator",
    imgSrc: "/images/sip.png",
    path: "/sip-calculator",
    description: "Plan monthly investments",
  },
  {
    label: "FD Calculator",
    imgSrc: "/images/fd.png",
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
      screen.getByRole("heading", { name: /our finance calculators/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SIP Calculator/ })).toHaveAttribute(
      "href",
      "/sip-calculator"
    );
    expect(screen.getByRole("link", { name: /FD Calculator/ })).toHaveAttribute(
      "href",
      "/fd-calculator"
    );
    expect(screen.getByText("Plan monthly investments")).toBeInTheDocument();
    // Configured copy wins; a known calculator without config copy gets the catalog's hint.
    expect(screen.getByText("Maturity value and interest")).toBeInTheDocument();
  });

  it("still lists every catalog calculator when the config has no tiles", async () => {
    mockGetConfig.mockResolvedValue({});

    render(await CalculatorsPage());

    expect(
      screen.getByRole("heading", { name: /our finance calculators/i })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(CALCULATORS.length);
    expect(screen.getByRole("link", { name: /PPF calculator/ })).toHaveAttribute(
      "href",
      "/ppf-calculator"
    );
  });

  it("keeps config tiles the catalog does not know, at the end", () => {
    const built = buildHubTiles([
      ...tiles,
      { label: "Brand new tool", imgSrc: "/x.png", path: "/brand-new" },
    ]);

    expect(built).toHaveLength(CALCULATORS.length + 1);
    expect(built[built.length - 1]).toMatchObject({ path: "/brand-new", imgSrc: "/x.png" });
    expect(built.find((tile) => tile.path === "/sip-calculator")?.label).toBe("SIP Calculator");
  });
});
