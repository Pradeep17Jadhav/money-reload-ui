import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SideDrawer, { DRAWER_COLLAPSED_KEY } from "./SideDrawer";

jest.mock("next/navigation", () => ({
  usePathname: () => "/expenses",
}));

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

describe("SideDrawer", () => {
  beforeEach(() => window.localStorage.clear());

  it("lists the workspace pages and marks the current one", () => {
    render(<SideDrawer />);

    expect(screen.getByRole("link", { name: /Overview/ })).toHaveAttribute(
      "href",
      "/overview",
    );
    expect(screen.getByRole("link", { name: /Expenses/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.queryByRole("link", { name: /Privacy/ }),
    ).not.toBeInTheDocument();
  });

  it("collapses to an icon rail and remembers the choice", async () => {
    const user = userEvent.setup();
    render(<SideDrawer />);

    await user.click(
      screen.getByRole("button", { name: "Collapse navigation" }),
    );

    expect(screen.getByRole("complementary")).toHaveAttribute(
      "data-collapsed",
      "true",
    );
    expect(window.localStorage.getItem(DRAWER_COLLAPSED_KEY)).toBe("1");
    expect(
      screen.getByRole("button", { name: "Expand navigation" }),
    ).toBeInTheDocument();
  });

  it("starts collapsed when that was the last choice", () => {
    window.localStorage.setItem(DRAWER_COLLAPSED_KEY, "1");
    render(<SideDrawer />);

    expect(screen.getByRole("complementary")).toHaveAttribute(
      "data-collapsed",
      "true",
    );
  });
});
