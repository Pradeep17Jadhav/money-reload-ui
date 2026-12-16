import { filterTools, groupTools } from "./groupTools";
import type { ToolsMenuItem } from "./ToolsMenu.types";

const items: ToolsMenuItem[] = [
  { to: "/calculators", label: "Calculators" },
  {
    to: "/sip-calculator",
    label: "SIP",
    category: "Investing",
    keywords: "mutual fund",
  },
  {
    to: "/ppf-calculator",
    label: "PPF",
    category: "Saving",
    description: "Public Provident Fund",
  },
  { to: "/epf-calculator", label: "EPF", category: "Retirement" },
  { to: "/addBlog", label: "Add Blog" },
];

describe("groupTools", () => {
  it("makes one column per category in catalog order, then More, without the hub", () => {
    expect(
      groupTools(items).map((group) => [
        group.name,
        group.items.map((i) => i.label),
      ]),
    ).toEqual([
      ["Investing", ["SIP"]],
      ["Saving", ["PPF"]],
      ["Retirement", ["EPF"]],
      ["More", ["Add Blog"]],
    ]);
  });
});

describe("filterTools", () => {
  it("matches label, description, category and keywords, case-insensitively", () => {
    expect(filterTools(items, "FUND").map((item) => item.label)).toEqual([
      "SIP",
      "PPF",
    ]);
    expect(filterTools(items, "retire").map((item) => item.label)).toEqual([
      "EPF",
    ]);
    expect(
      filterTools(items, "public provident").map((item) => item.label),
    ).toEqual(["PPF"]);
  });

  it("returns everything for a blank query", () => {
    expect(filterTools(items, "  ")).toBe(items);
  });
});
