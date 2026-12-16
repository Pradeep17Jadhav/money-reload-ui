import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CalculatorLauncher from "./CalculatorLauncher";
import { RECENT_CALCULATORS_KEY } from "@/hooks/Navigation/useRecentCalculators";

let mockIsINR = true;

jest.mock("next/navigation", () => ({
  usePathname: () => "/expenses",
}));

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

jest.mock("@/contexts/currency", () => ({
  useCurrency: () => ({ currency: mockIsINR ? "INR" : "USD", isINR: mockIsINR }),
}));

const open = async () => {
  const user = userEvent.setup();
  render(<CalculatorLauncher />);
  await user.click(screen.getByRole("button", { name: "Calculators" }));
  return { user, panel: await screen.findByRole("dialog", { name: "Calculators" }) };
};

describe("CalculatorLauncher", () => {
  beforeEach(() => {
    mockIsINR = true;
    window.localStorage.clear();
  });

  it("opens every calculator, shelved by category", async () => {
    const { panel } = await open();

    expect(within(panel).getByRole("heading", { name: "Investing" })).toBeInTheDocument();
    expect(within(panel).getByRole("heading", { name: "Tax & salary" })).toBeInTheDocument();
    expect(within(panel).getByRole("link", { name: "PPF" })).toHaveAttribute(
      "href",
      "/ppf-calculator",
    );
    expect(within(panel).getByRole("link", { name: /All calculators/ })).toHaveAttribute(
      "href",
      "/calculators",
    );
  });

  it("filters as you type", async () => {
    const { user, panel } = await open();

    await user.type(within(panel).getByLabelText("Filter calculators"), "pension");

    expect(within(panel).getByRole("link", { name: "NPS" })).toBeInTheDocument();
    expect(within(panel).queryByRole("link", { name: "GST" })).not.toBeInTheDocument();
  });

  it("says so when nothing matches", async () => {
    const { user, panel } = await open();

    await user.type(within(panel).getByLabelText("Filter calculators"), "zzzz");

    expect(within(panel).getByText(/No calculator matches/)).toBeInTheDocument();
  });

  it("leaves India-only calculators out for other currencies", async () => {
    mockIsINR = false;
    const { panel } = await open();

    expect(within(panel).queryByRole("link", { name: "PPF" })).not.toBeInTheDocument();
    expect(within(panel).getByRole("link", { name: "SIP" })).toBeInTheDocument();
  });

  it("offers the recently used calculators first", async () => {
    window.localStorage.setItem(
      RECENT_CALCULATORS_KEY,
      JSON.stringify(["/gst-calculator", "/not-a-calculator"]),
    );
    const { panel } = await open();

    const recent = within(panel).getByRole("navigation", { name: "Recently used calculators" });
    expect(within(recent).getByRole("link")).toHaveAttribute("href", "/gst-calculator");
  });
});
