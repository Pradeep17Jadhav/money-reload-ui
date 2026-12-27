import {
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  isThemePreference,
  resolveTheme,
} from "./theme";

describe("resolveTheme", () => {
  it.each([
    ["system", false, "light"],
    ["system", true, "dark"],
    ["light", false, "light"],
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["dark", true, "dark"],
  ] as const)(
    "preference %s with system dark=%s shows %s",
    (preference, systemDark, expected) => {
      expect(resolveTheme(preference, systemDark)).toBe(expected);
    }
  );
});

describe("isThemePreference", () => {
  it.each([
    ["system", true],
    ["light", true],
    ["dark", true],
    ["sepia", false],
    [null, false],
    ["", false],
  ])("%p is valid: %s", (value, expected) => {
    expect(isThemePreference(value)).toBe(expected);
  });
});

describe("THEME_INIT_SCRIPT", () => {
  it("reads the same storage key and sets the data-theme attribute", () => {
    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain("data-theme");
  });
});
