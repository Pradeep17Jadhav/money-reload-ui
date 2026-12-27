import { readFileSync } from "node:fs";
import path from "node:path";

const globals = readFileSync(
  path.join(__dirname, "../../app/globals.css"),
  "utf8",
);

const declarations = (block: string) =>
  Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((match) => [
      match[1],
      match[2].trim(),
    ]),
  );

// The dark palette sits under `:root[data-theme="dark"]`, which the theme script sets on <html>.
const darkStart = globals.indexOf(':root[data-theme="dark"] {');
const light = declarations(globals.slice(0, darkStart));
const dark = declarations(globals.slice(darkStart, globals.indexOf("iframe", darkStart)));

describe("global design tokens", () => {
  it("keeps the brand green and defines the v2 light/dark surfaces", () => {
    // The brand green is the one colour v2 keeps verbatim from v1.
    expect(light).toMatchObject({
      primary: "#06b26b",
      "primary-light": "#06b26bca",
      "on-primary": "#ffffff",
      background: "#eef2ee",
      "background-secondary": "#ffffff",
      "background-ternary": "#f4f7f4",
      foreground: "#13201b",
      "border-color": "#e2e8e3",
    });
    expect(dark).toMatchObject({
      background: "#070c0a",
      "background-secondary": "#0f1714",
      "background-ternary": "#15201b",
      foreground: "#e8efec",
      "border-color": "#1e2b25",
    });
    // Dark mode never redefines the brand colour.
    expect(dark.primary).toBeUndefined();
    for (const token of [
      "profit",
      "loss",
      "primary-blue",
      "shadow-primary",
      "shadow-elevated",
      "ink",
      "ring",
      "gutter",
      "page-max",
      "font-display",
      "gradient-hero",
      "gradient-button",
      "surface-input",
    ]) {
      expect({ token, defined: light[token] !== undefined }).toEqual({
        token,
        defined: true,
      });
    }
  });

  it("exposes one shared scale for spacing, radii, type and motion", () => {
    for (const token of [
      "space-1",
      "space-2",
      "space-3",
      "space-4",
      "space-5",
      "space-6",
      "radius-sm",
      "radius-md",
      "radius-lg",
      "radius-xl",
      "radius-pill",
      "text-sm",
      "text-base",
      "text-lg",
      "text-xl",
      "text-2xl",
      "text-3xl",
      "text-display",
      "leading-tight",
      "leading-normal",
      "motion-fast",
      "motion-base",
      "focus-ring",
      "appbar-height",
      "accent-soft",
      "accent-border",
      "background-primary",
      "error",
    ]) {
      expect({ token, defined: light[token] !== undefined }).toEqual({
        token,
        defined: true,
      });
    }
  });

  it("keeps global heading sizes fluid and respects reduced motion", () => {
    expect(globals).toMatch(/--text-display:\s*clamp\(/);
    expect(globals).toMatch(/h1\s*\{[\s\S]*?var\(--text-display\)/);
    expect(globals).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });
});
