// Size budget for the built site, run after `next build` (see "postbuild" in package.json).
// Sizes are gzipped, as a visitor's browser receives them. A build fails when a budget is exceeded.
//
// Measured when the budgets were set (gzipped): largest JS chunk ~125 KB, all JS ~1,900 KB,
// all CSS ~127 KB. The budgets leave room for normal growth; raise one only with a reason.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const BUDGET_KB = {
  largestJsChunk: 160,
  allJs: 2400,
  allCss: 160,
};

const STATIC_DIR = join(process.cwd(), ".next", "static");

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

if (!existsSync(STATIC_DIR)) {
  console.error(`check-size: ${STATIC_DIR} not found. Run "next build" first.`);
  process.exit(1);
}

const kb = (bytes) => bytes / 1024;
const gzipKb = (path) => kb(gzipSync(readFileSync(path)).length);

let largest = { path: "", size: 0 };
let allJs = 0;
let allCss = 0;

for (const path of walk(STATIC_DIR)) {
  if (path.endsWith(".js")) {
    const size = gzipKb(path);
    allJs += size;
    if (size > largest.size) largest = { path, size };
  } else if (path.endsWith(".css")) {
    allCss += gzipKb(path);
  }
}

const failures = [];
if (largest.size > BUDGET_KB.largestJsChunk) {
  failures.push(`largest JS chunk ${largest.size.toFixed(1)} KB > ${BUDGET_KB.largestJsChunk} KB (${largest.path})`);
}
if (allJs > BUDGET_KB.allJs) {
  failures.push(`all JS ${allJs.toFixed(0)} KB > ${BUDGET_KB.allJs} KB`);
}
if (allCss > BUDGET_KB.allCss) {
  failures.push(`all CSS ${allCss.toFixed(1)} KB > ${BUDGET_KB.allCss} KB`);
}

console.log(
  `check-size: largest JS chunk ${largest.size.toFixed(1)} KB, all JS ${allJs.toFixed(0)} KB, all CSS ${allCss.toFixed(1)} KB (gzipped)`,
);

if (failures.length) {
  console.error("check-size: over budget:\n  " + failures.join("\n  "));
  process.exit(1);
}
