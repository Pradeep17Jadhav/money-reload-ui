import { render, screen } from "@testing-library/react";
import { CALCULATOR_CATALOG } from "@/constants/calculatorCatalog";
import { getFooterData } from "@/components/Footer/helpers";
import HomePage from "./HomePage";

jest.mock("./QuickCalc", () => ({ __esModule: true, default: () => null }));
jest.mock("./HeroActions", () => ({ __esModule: true, default: () => null }));

const catalogPaths = CALCULATOR_CATALOG.map((entry) => entry.path);

describe("HomePage", () => {
  it("counts the calculators of the catalogue", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("region", { name: "MoneyReload in numbers" }),
    ).toHaveTextContent(
      new RegExp(`calculators\\s*${CALCULATOR_CATALOG.length}(?!\\d)`),
    );
  });

  it("links only to calculators that exist, here and in the footer", () => {
    render(<HomePage />);
    const paths = [
      ...screen.getAllByRole("link").map((link) => link.getAttribute("href")),
      ...getFooterData()
        .flatMap((column) => column.columnItems)
        .map((item) => item.href.replace(/^[.]/, "")),
    ].filter((path) => path?.endsWith("-calculator"));

    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) expect(catalogPaths).toContain(path);
  });
});
