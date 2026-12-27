import { render, screen } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import NotFoundView from "./NotFoundView";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/CommandPalette/SearchTrigger", () => ({
  __esModule: true,
  default: () => <button type="button">Search</button>,
}));

describe("NotFoundView", () => {
  it.each([
    ["authenticated", "/overview"],
    ["unauthenticated", "/"],
    ["initialising", "/"],
  ])("offers a way out that fits the visitor (%s)", (status, href) => {
    (useAuth as jest.Mock).mockReturnValue({ status });
    render(<NotFoundView />);

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual([href, "/calculators"]);
  });
});
