// Phone-width check: loads every public page from the built sitemap at 320 px wide and fails
// when a page scrolls sideways. Run it against a production server (`npm run start`).
//
//   BASE_URL=http://localhost:3000 node scripts/check-320.mjs
//
// The browser is the Chromium that Playwright installed. Set CHROME_PATH to use another one.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const CHROME_PATH =
  process.env.CHROME_PATH ||
  join(process.env.LOCALAPPDATA || "", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe");
const WIDTH = 320;
const HEIGHT = 640;

const sitemap = readFileSync(join(process.cwd(), "public", "sitemap-0.xml"), "utf8");
const live = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (live.length === 0) {
  console.error("check-320: no pages in public/sitemap-0.xml. Run `npm run build` first.");
  process.exit(1);
}

const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT } });
const page = await context.newPage();

const failures = [];
for (const path of live) {
  const response = await page.goto(BASE_URL + path, { waitUntil: "load" });
  if (!response || !response.ok()) {
    failures.push(`${path}: HTTP ${response ? response.status() : "no response"}`);
    continue;
  }
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  if (width > WIDTH) failures.push(`${path}: scrolls sideways, page is ${width} px wide`);
}

await browser.close();

console.log(`check-320: ${live.length} pages at ${WIDTH} px`);
if (failures.length) {
  console.error("check-320: failed:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("check-320: no page scrolls sideways");
