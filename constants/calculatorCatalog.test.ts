import fs from "node:fs";
import path from "node:path";
import {
  CALCULATORS,
  CALCULATOR_CATEGORY_ORDER,
  POPULAR_CALCULATOR_PATHS,
  calculatorsFor,
  groupCalculators,
  relatedCalculators,
} from "./calculatorCatalog";
import { getToolLinks, onlyCalculators, toolNavPages } from "./tools";
import { DEFINITIONS } from "@/components/Calculator/QuickCalculator/definitions";
import { QUICK_PAGES } from "@/components/Calculator/QuickCalculatorPage/content";
import { getFooterData } from "@/components/Footer/helpers";

const appDir = path.join(__dirname, "..", "app");

describe("calculator catalog", () => {
  it("lists every path once", () => {
    const paths = CALCULATORS.map((entry) => entry.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it.each(CALCULATORS.map((entry) => entry.path))("%s has a page", (route) => {
    expect(fs.existsSync(path.join(appDir, route, "page.tsx"))).toBe(true);
  });

  it("gives every quick calculator page content whose path is in the catalog", () => {
    for (const id of Object.keys(DEFINITIONS) as (keyof typeof DEFINITIONS)[]) {
      const content = QUICK_PAGES[id];
      expect(content).toBeDefined();
      expect(CALCULATORS.some((entry) => entry.path === content.path)).toBe(true);
      expect(content.guide.length).toBeGreaterThan(0);
    }
  });

  it("keeps India-only calculators away from other currencies", () => {
    const usd = calculatorsFor(false).map((entry) => entry.path);
    expect(usd).not.toContain("/ppf-calculator");
    expect(usd).not.toContain("/income-tax-calculator");
    expect(usd).toContain("/sip-calculator");
    expect(calculatorsFor(true)).toHaveLength(CALCULATORS.length);
  });

  it("groups in category order", () => {
    const groups = groupCalculators(CALCULATORS).map((group) => group.category);
    expect(groups).toEqual(CALCULATOR_CATEGORY_ORDER);
  });

  it("suggests the same category first, never the current page", () => {
    const related = relatedCalculators("/ppf-calculator", CALCULATORS, 4);
    expect(related.map((entry) => entry.path)).not.toContain("/ppf-calculator");
    expect(related[0].category).toBe("Saving");
    expect(related).toHaveLength(4);
  });

  it("only names popular calculators that exist", () => {
    for (const popular of POPULAR_CALCULATOR_PATHS) {
      expect(CALCULATORS.some((entry) => entry.path === popular)).toBe(true);
    }
  });
});

describe("tool links", () => {
  const tools = getToolLinks({ currency: "INR", isINR: true });

  it("puts the hub first, then every calculator", () => {
    expect(tools[0].to).toBe("/calculators");
    expect(onlyCalculators(tools)).toHaveLength(CALCULATORS.length);
  });

  it("gives the sidebar a single calculators entry instead of the whole list", () => {
    expect(toolNavPages(tools)).toEqual([
      expect.objectContaining({ to: "/calculators", label: "Calculators", group: "Tools" }),
    ]);
  });

  it("adds the blog editor only in development", () => {
    expect(tools.some((tool) => tool.to === "/addBlog")).toBe(false);
    expect(
      getToolLinks({ currency: "INR", isINR: true, isDevelopment: true }).some(
        (tool) => tool.to === "/addBlog",
      ),
    ).toBe(true);
  });
});

describe("footer", () => {
  it("links every calculator", () => {
    const hrefs = getFooterData().flatMap((column) =>
      column.columnItems.map((item) => item.href),
    );
    for (const entry of CALCULATORS) {
      expect(hrefs).toContain(entry.path);
    }
  });
});
