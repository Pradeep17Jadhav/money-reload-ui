import {
  APP_NAV_PAGES,
  groupNavPages,
  isActivePath,
  isAppRoute,
  PATHS,
} from "@/constants/path";

describe("isAppRoute", () => {
  it.each([
    PATHS.PROFILE,
    PATHS.LOANS,
    PATHS.EXPENSES,
    PATHS.FD,
    PATHS.CREDIT_CARDS,
    PATHS.RECURRING_ITEMS_NEW,
    "/recurring/abc123",
    "/cards",
  ])("treats %s as part of the workspace", (path) => {
    expect(isAppRoute(path)).toBe(true);
  });

  it.each([
    "/",
    "/about-us",
    "/blog",
    "/blog/some-post",
    "/calculators",
    "/sip-calculator",
    "/loan-emi-calculator",
    "/login",
    "/register",
    "/privacy-policy",
    "/fd-calculator",
    "/rd-calculator",
  ])("keeps %s outside the workspace", (path) => {
    expect(isAppRoute(path)).toBe(false);
  });

  it("is false without a path", () => {
    expect(isAppRoute(null)).toBe(false);
    expect(isAppRoute(undefined)).toBe(false);
  });
});

describe("isActivePath", () => {
  it("matches the route and its sub-routes only", () => {
    expect(isActivePath("/recurringItems/new", "/recurringItems")).toBe(true);
    expect(isActivePath("/recurringItems", "/recurring")).toBe(false);
    expect(isActivePath("/fd-calculator", "/fd")).toBe(false);
  });
});

describe("APP_NAV_PAGES", () => {
  it("starts with the overview and leaves the general pages to the footer", () => {
    expect(APP_NAV_PAGES[0].to).toBe(PATHS.PROFILE);
    expect(APP_NAV_PAGES.some((page) => page.group === "General")).toBe(false);
  });

  it("groups pages in the drawer's order with no empty groups", () => {
    const groups = groupNavPages(APP_NAV_PAGES);
    expect(groups.map((group) => group.group)).toEqual([
      "Overview",
      "Money",
      "Investments",
      "Cards",
      "Recurring",
      "Reference",
    ]);
    expect(groups.every((group) => group.pages.length > 0)).toBe(true);
  });
});
