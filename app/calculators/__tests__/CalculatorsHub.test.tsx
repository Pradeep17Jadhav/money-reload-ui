import { fireEvent, render, screen } from "@testing-library/react";
import CalculatorsHub, { HubTile } from "../CalculatorsHub";

const tiles: HubTile[] = [
  {
    path: "/sip-calculator",
    label: "SIP Calculator",
    imgSrc: "/sip.png",
    description: "Monthly investing",
  },
  {
    path: "/fd-calculator",
    label: "FD Calculator",
    imgSrc: "/fd.png",
    description: "Fixed deposits",
  },
  {
    path: "/loan-emi-calculator",
    label: "Loan EMI Calculator",
    imgSrc: "/loan.png",
    description: "Monthly instalments",
  },
];

const shelfNames = () =>
  screen
    .queryAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent);

describe("CalculatorsHub", () => {
  it("groups the calculators into category shelves, in category order", () => {
    render(<CalculatorsHub tiles={tiles} />);

    expect(shelfNames()).toEqual(["Investing", "Saving", "Borrowing"]);
    expect(
      screen.getByRole("link", { name: /SIP Calculator/ }),
    ).toHaveAttribute("href", "/sip-calculator");
  });

  it("offers a chip per category present, and filters to one when pressed", () => {
    render(<CalculatorsHub tiles={tiles} />);

    expect(
      screen.queryByRole("button", { name: "Tax" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Saving" }));

    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(shelfNames()).toEqual(["Saving"]);
  });

  it("searches labels and descriptions, and says when nothing matches", () => {
    render(<CalculatorsHub tiles={tiles} />);
    const search = screen.getByRole("searchbox", { name: "Find a calculator" });

    fireEvent.change(search, { target: { value: "instalments" } });
    expect(shelfNames()).toEqual(["Borrowing"]);

    fireEvent.change(search, { target: { value: "crypto" } });
    expect(shelfNames()).toEqual([]);
    expect(screen.getByText(/No calculator matches/)).toBeInTheDocument();
  });
});
