import { getToolLinks } from "@/constants/tools";
import { APP_NAV_PAGES } from "@/constants/path";
import { buildCommandItems } from "./commands";

const tools = getToolLinks({ currency: "INR", isINR: true });

describe("buildCommandItems", () => {
  it("offers calculators and general pages, but no workspace pages, to visitors", () => {
    const items = buildCommandItems({ tools, isAuthenticated: false });

    expect(items.some((item) => item.section === "Workspace")).toBe(false);
    expect(items.filter((item) => item.section === "Calculators")).toHaveLength(
      tools.length,
    );
    expect(items.some((item) => item.section === "MoneyReload")).toBe(true);
  });

  it("puts every workspace page first for a signed-in user", () => {
    const items = buildCommandItems({ tools, isAuthenticated: true });
    const workspace = items.slice(0, APP_NAV_PAGES.length);

    expect(workspace.map((item) => item.to)).toEqual(
      APP_NAV_PAGES.map((page) => page.to),
    );
    expect(workspace.every((item) => item.section === "Workspace")).toBe(true);
  });

  it("names the hub 'All calculators' and every other tool '<label> calculator'", () => {
    const items = buildCommandItems({ tools, isAuthenticated: false });
    const hub = items.find((item) => item.to === "/calculators");
    const sip = items.find((item) => item.to === "/sip-calculator");

    expect(hub?.label).toBe("All calculators");
    expect(sip?.label).toMatch(/calculator$/);
  });
});
