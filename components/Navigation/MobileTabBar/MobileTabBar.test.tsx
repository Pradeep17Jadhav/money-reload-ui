import { render, screen, within } from "@testing-library/react";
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

    await user.click(screen.getByRole("link", { name: "Loans" }));
    expect(scrollTo).not.toHaveBeenCalled();
    await user.click(screen.getByRole("link", { name: "Expenses" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

    scrollTo.mockRestore();
    mockPathname = "/bankAccounts";
  });

  it("offers four tabs and a More button", () => {
    render(<MobileTabBar />);
    const bar = screen.getByRole("navigation", { name: "Mobile navigation" });

    expect(
      within(bar)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/profile", "/expenses", "/loans", "/investments"]);
    expect(
      within(bar).getByRole("button", { name: "More" }),
    ).toBeInTheDocument();
  });

  it("opens every workspace page from More", async () => {
    const user = userEvent.setup();
    render(<MobileTabBar />);

    await user.click(screen.getByRole("button", { name: "More" }));

    const sheet = screen.getByRole("dialog", { name: "All pages" });
    expect(
      within(sheet).getByRole("link", { name: /Bank Accounts/ }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(sheet).getByRole("link", { name: /Subscriptions/ }),
    ).toBeInTheDocument();
  });
});
