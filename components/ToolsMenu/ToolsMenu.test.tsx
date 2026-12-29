import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ToolsMenu from "./ToolsMenu";
import type { ToolsMenuItem } from "./ToolsMenu.types";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => {
    // jest.mock factories are hoisted above imports, so React has to be required here.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const React = require("react");
    return React.createElement("a", { href, ...rest }, children);
  },
}));

jest.mock("@/helpers/analytics", () => ({
  AnalyticsEventType: { APPBAR_NAVIGATION: "appbar_navigation" },
  trackEvent: jest.fn(),
}));

jest.mock("@/helpers/recentCalculators", () => ({
  readRecentCalculators: () => [],
}));

const items: ToolsMenuItem[] = [
  { to: "/sip-calculator", label: "SIP", category: "Investing" },
  { to: "/ppf-calculator", label: "PPF", category: "Saving" },
];

const trigger = () => screen.getByRole("button", { name: "Tools" });
const filter = () => screen.queryByRole("searchbox", { name: "Filter calculators" });

describe("ToolsMenu", () => {
  it("does not open when the trigger is only hovered", async () => {
    const user = userEvent.setup();
    render(<ToolsMenu items={items} activePath="/" />);

    await user.hover(trigger());

    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(filter()).toBeNull();
  });

  it("opens on a click and closes on a second click of the trigger", async () => {
    const user = userEvent.setup();
    render(<ToolsMenu items={items} activePath="/" />);

    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(filter()).not.toBeNull();

    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(filter()).toBeNull();
  });

  it("closes on a press outside the menu", async () => {
    const user = userEvent.setup();
    render(
      <>
        <p>Elsewhere</p>
        <ToolsMenu items={items} activePath="/" />
      </>,
    );
    await user.click(trigger());

    await user.click(screen.getByText("Elsewhere"));

    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(filter()).toBeNull();
  });

  it("closes on Escape and gives focus back to the trigger", async () => {
    const user = userEvent.setup();
    render(<ToolsMenu items={items} activePath="/" />);
    await user.click(trigger());
    filter()?.focus();

    await user.keyboard("{Escape}");

    expect(filter()).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveFocus();
  });

  it("stays open when the empty part of the panel is pressed", async () => {
    const user = userEvent.setup();
    render(<ToolsMenu items={items} activePath="/" />);
    await user.click(trigger());
    const panelTop = filter()?.closest("div");

    await user.click(panelTop as HTMLElement);

    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(filter()).not.toBeNull();
  });
});
