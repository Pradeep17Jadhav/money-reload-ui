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

const light = declarations(globals.slice(0, globals.indexOf("@media")));
const dark = declarations(
  globals.slice(globals.indexOf("@media (prefers-color-scheme: dark)")),
);

describe("global design tokens", () => {
  it("keeps the brand green and defines the v2 light/dark surfaces", () => {
    // The brand green is the one colour v2 keeps verbatim from v1.
    expect(light).toMatchObject({
      primary: "#06b26b",
      "primary-light": "#06b26bca",
      "on-primary": "#ffffff",
      background: "#f5f7fa",
      "background-secondary": "#ffffff",
      "background-ternary": "#f1f4f8",
      foreground: "#101828",
      "border-color": "#e4e7ec",
    });
    expect(dark).toMatchObject({
      background: "#0b0e13",
      "background-secondary": "#12171f",
      "background-ternary": "#19202a",
      foreground: "#eef1f5",
      "border-color": "#232a35",
    });
    // Dark mode never redefines the brand colour.
    expect(dark.primary).toBeUndefined();
    for (const token of [
      "profit",
      "loss",
      "primary-blue",
      "shadow-primary",
      "shadow-elevated",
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
