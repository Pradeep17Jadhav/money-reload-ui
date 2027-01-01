import { readFileSync, existsSync } from "fs";
import { join } from "path";

// Signed-in and other private addresses. Each must set noindex in its own metadata, and must
// not be in the sitemap (next-sitemap.config.js). robots.txt must not block them, so that
// crawlers can read the noindex tag.
const PRIVATE_ROUTES = [
  "addBlog", "bankAccounts", "budgets", "contacts", "creditCards", "debitCards",
  "expenses", "fd", "forgot-password", "gold", "goals", "income", "investments",
  "loans", "login", "merchants", "mutual-funds", "mutual-funds/[id]", "mutual-funds/new",
  "net-worth", "overview", "portfolio", "profile", "provident-fund", "rd",
  "recurringItems", "register", "salary", "stocks", "stocks/[id]", "stocks/new",
  "subscriptions", "tasks", "transactions",
];

const appDir = join(process.cwd(), "app");

describe("private pages", () => {
  it.each(PRIVATE_ROUTES)("%s sets noindex", (route) => {
    const file = join(appDir, route, "page.tsx");
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, "utf8")).toMatch(/robots:\s*\{\s*index:\s*false/);
  });

  it("robots.txt is not built from the private list", () => {
    const config = readFileSync(join(process.cwd(), "next-sitemap.config.js"), "utf8");
    expect(config).not.toMatch(/disallow:\s*PRIVATE/);
  });
});
