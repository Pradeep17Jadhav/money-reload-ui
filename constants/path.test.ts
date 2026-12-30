import {
  APP_NAV_PAGES,
  groupNavPages,
  isActivePath,
  isAppRoute,
  PATHS,
  showsAppFrame,
} from "@/constants/path";

describe("isAppRoute", () => {
  it.each([
    PATHS.PROFILE,
    PATHS.LOANS,
    PATHS.EXPENSES,
    PATHS.FD,
    PATHS.CREDIT_CARDS,
    PATHS.RECURRING_ITEMS,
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
    "/forgot-password",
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
    expect(isActivePath("/recurringItems", "/recurringItems")).toBe(true);
    expect(isActivePath("/recurringItems", "/recurring")).toBe(false);
    expect(isActivePath("/fd-calculator", "/fd")).toBe(false);
  });
});

describe("APP_NAV_PAGES", () => {
  it("starts with the overview and leaves the general pages to the footer", () => {
    expect(APP_NAV_PAGES[0].to).toBe(PATHS.OVERVIEW);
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

describe("showsAppFrame", () => {
  it("keeps the signed-in frame on workspace, calculator and content pages", () => {
    for (const path of [
      PATHS.PROFILE,
      "/expenses",
      "/sip-calculator",
      "/calculators",
      "/blog/some-post",
      "/",
    ]) {
      expect({ path, frame: showsAppFrame(path) }).toEqual({
        path,
        frame: true,
      });
    }
  });

  it("drops the frame on the pages for signed-out people", () => {
    expect(showsAppFrame(PATHS.FORGOT_PASSWORD)).toBe(false);
    expect(showsAppFrame(PATHS.LOGIN)).toBe(false);
    expect(showsAppFrame(PATHS.REGISTER)).toBe(false);
  });
});
