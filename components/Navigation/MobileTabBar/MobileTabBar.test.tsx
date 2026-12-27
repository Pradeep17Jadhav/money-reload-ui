import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MobileTabBar from "./MobileTabBar";

let mockPathname = "/bankAccounts";

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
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

describe("MobileTabBar", () => {
  it("goes to the top of the page when its own tab is pressed", async () => {
    const scrollTo = jest
      .spyOn(window, "scrollTo")
      .mockImplementation(() => undefined);
    mockPathname = "/expenses";
    const user = userEvent.setup();
    render(<MobileTabBar />);

    await user.click(screen.getByRole("link", { name: "Tasks" }));
    expect(scrollTo).not.toHaveBeenCalled();
    await user.click(screen.getByRole("link", { name: "Expenses" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

    scrollTo.mockRestore();
    mockPathname = "/bankAccounts";
  });

  it("offers five tabs and no More button", () => {
    render(<MobileTabBar />);
    const bar = screen.getByRole("navigation", { name: "Mobile navigation" });

    expect(
      within(bar)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      "/overview",
      "/tasks",
      "/expenses",
      "/investments",
      "/calculators",
    ]);
    expect(
      within(bar).queryByRole("button", { name: "More" }),
    ).not.toBeInTheDocument();
  });

  it("opens every workspace page when the bar is swiped up", () => {
    render(<MobileTabBar />);
    const bar = screen.getByRole("navigation", { name: "Mobile navigation" });

    fireEvent.touchStart(bar, { touches: [{ clientY: 300 }] });
    fireEvent.touchEnd(bar, { changedTouches: [{ clientY: 200 }] });

    const sheet = screen.getByRole("dialog", { name: "All pages" });
    expect(
      within(sheet).getByRole("link", { name: /Bank Accounts/ }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(sheet).getByRole("link", { name: /Subscriptions/ }),
    ).toBeInTheDocument();
  });

  it("closes All pages on a swipe down from its header or its list", () => {
    render(<MobileTabBar />);
    const bar = screen.getByRole("navigation", { name: "Mobile navigation" });
    fireEvent.touchStart(bar, { touches: [{ clientY: 300 }] });
    fireEvent.touchEnd(bar, { changedTouches: [{ clientY: 200 }] });

    const sheet = screen.getByRole("dialog", { name: "All pages" });
    const list = within(sheet).getByRole("navigation", { name: "Workspace pages" });
    fireEvent.touchStart(list, { touches: [{ clientY: 200 }] });
    fireEvent.touchEnd(list, { changedTouches: [{ clientY: 280 }] });

    expect(screen.queryByRole("dialog", { name: "All pages" })).not.toBeInTheDocument();
  });
});
