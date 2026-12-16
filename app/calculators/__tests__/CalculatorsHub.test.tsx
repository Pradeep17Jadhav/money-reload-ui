import { fireEvent, render, screen, within } from "@testing-library/react";
import CalculatorsHub from "../CalculatorsHub";
import { buildHubTiles, MORE_TOOLS } from "../hubTiles";
import { CALCULATOR_CATALOG } from "@/constants/calculatorCatalog";

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));

const configTiles = [
  {
    path: "/sip-calculator",
    label: "SIP Calculator",
    imgSrc: "/sip.png",
    description: "Monthly investing",
  },
  { path: "/new-tool", label: "New Tool", imgSrc: "/new.png" },
];

const shelfNames = () =>
  screen
    .queryAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent);

describe("buildHubTiles", () => {
  it("lists every catalog calculator, using the config's label, image and copy when present", () => {
    const tiles = buildHubTiles(configTiles);
    const sip = tiles.find((tile) => tile.path === "/sip-calculator");
    const ppf = tiles.find((tile) => tile.path === "/ppf-calculator");

    expect(tiles).toHaveLength(CALCULATOR_CATALOG.length + 1);
    expect(sip).toMatchObject({
      label: "SIP Calculator",
      imgSrc: "/sip.png",
      description: "Monthly investing",
      category: "Investing",
    });
    expect(ppf).toMatchObject({
      label: "PPF Calculator",
      category: "Saving",
      indiaOnly: true,
    });
    expect(ppf?.imgSrc).toBeUndefined();
    expect(ppf?.icon).toBeDefined();
  });

  it("keeps configured tiles the catalog does not know, under More tools", () => {
    const extra = buildHubTiles(configTiles).find(
      (tile) => tile.path === "/new-tool",
    );
    expect(extra).toMatchObject({ label: "New Tool", category: MORE_TOOLS });
  });
});

describe("CalculatorsHub", () => {
  it("groups every calculator into category shelves, in category order", () => {
    render(<CalculatorsHub configTiles={configTiles} />);

    expect(shelfNames()).toEqual([
      "Investing",
      "Saving",
      "Retirement",
      "Borrowing",
      "Tax & salary",
      "Everyday maths",
      "More tools",
    ]);
    expect(
      screen.getByRole("link", { name: /SIP Calculator/ }),
    ).toHaveAttribute("href", "/sip-calculator");
    expect(
      screen.getByRole("link", { name: /Rent vs Buy Calculator/ }),
    ).toHaveAttribute("href", "/rent-vs-buy-calculator");
  });

  it("filters to one category when its chip is pressed", () => {
    render(<CalculatorsHub configTiles={configTiles} />);

    fireEvent.click(screen.getByRole("button", { name: "Retirement" }));

    expect(screen.getByRole("button", { name: "Retirement" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(shelfNames()).toEqual(["Retirement"]);
    const shelf = screen
      .getByRole("heading", { name: "Retirement" })
      .closest("section") as HTMLElement;
    expect(
      within(shelf).getByRole("link", { name: /EPF Calculator/ }),
    ).toBeInTheDocument();
  });

  it("searches labels, descriptions and keywords, and says when nothing matches", () => {
    render(<CalculatorsHub configTiles={configTiles} />);
    const search = screen.getByRole("searchbox", { name: "Find a calculator" });

    fireEvent.change(search, { target: { value: "rent allowance" } });
    expect(shelfNames()).toEqual(["Tax & salary"]);

    fireEvent.change(search, { target: { value: "crypto" } });
    expect(shelfNames()).toEqual([]);
    expect(screen.getByText(/No calculator matches/)).toBeInTheDocument();
  });
});
