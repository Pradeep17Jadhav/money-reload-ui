import { render, screen } from "@testing-library/react";
import { useTheme } from "@mui/material/styles";
import ThemeProvider from "@/components/ThemeProvider/ThemeProvider";

const mockUseMediaQuery = jest.fn();

jest.mock("@mui/material/useMediaQuery", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockUseMediaQuery(...args),
}));

jest.mock("next/font/google", () => ({
  Inter: () => ({ className: "inter", style: { fontFamily: "Inter" } }),
  Manrope: () => ({
    className: "manrope",
    variable: "--font-manrope",
    style: { fontFamily: "Manrope" },
  }),
}));

/** Exposes the MUI theme a consumer actually receives from the provider. */
const ThemeProbe = () => {
  const theme = useTheme();
  const overrides = theme.components ?? {};

  return (
    <div
      data-testid="theme-probe"
      data-mode={theme.palette.mode}
      data-font={theme.typography.fontFamily}
      data-primary={theme.palette.primary.main}
      data-outline={JSON.stringify(
        overrides.MuiOutlinedInput?.styleOverrides?.root ?? {},
      )}
      data-table={JSON.stringify(
        overrides.MuiTable?.styleOverrides?.root ?? {},
      )}
      data-cell={JSON.stringify(
        overrides.MuiTableCell?.styleOverrides?.root ?? {},
      )}
      data-accordion={JSON.stringify(
        overrides.MuiAccordion?.styleOverrides?.root ?? {},
      )}
      data-accordion-summary={JSON.stringify(
        overrides.MuiAccordionSummary?.styleOverrides?.root ?? {},
      )}
      data-accordion-details={JSON.stringify(
        overrides.MuiAccordionDetails?.styleOverrides?.root ?? {},
      )}
    />
  );
};

const readProbe = () => {
  const probe = screen.getByTestId("theme-probe");

  return {
    mode: probe.getAttribute("data-mode"),
    font: probe.getAttribute("data-font"),
    primary: probe.getAttribute("data-primary"),
    outline: JSON.parse(probe.getAttribute("data-outline") ?? "{}"),
    table: JSON.parse(probe.getAttribute("data-table") ?? "{}"),
    cell: JSON.parse(probe.getAttribute("data-cell") ?? "{}"),
    accordion: JSON.parse(probe.getAttribute("data-accordion") ?? "{}"),
    summary: JSON.parse(probe.getAttribute("data-accordion-summary") ?? "{}"),
    details: JSON.parse(probe.getAttribute("data-accordion-details") ?? "{}"),
  };
};

describe("ThemeProvider", () => {
  it.each(["light", "dark"] as const)(
    "keeps the %s v2 theme contract for every MUI override",
    (mode) => {
      mockUseMediaQuery.mockReturnValue(mode === "dark");

      render(
        <ThemeProvider>
          <ThemeProbe />
        </ThemeProvider>,
      );

      const probe = readProbe();

      expect(probe.mode).toBe(mode);
      expect(probe.font).toBe("Inter");
      expect(probe.outline).toMatchObject({
        borderRadius: "var(--radius-md)",
        // Round 2: tonal filled fields with no resting outline.
        backgroundColor: "var(--surface-input)",
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: "transparent",
        },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--border-strong)",
        },
        "&.Mui-focused": { boxShadow: "var(--focus-ring)" },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--primary)",
          borderWidth: "1px",
        },
      });
      // Every surface reads the theme tokens, so the two modes differ only in the
      // CSS variables and never in the overrides themselves.
      expect(probe.table.backgroundColor).toBe("var(--background-secondary)");
      expect(probe.cell.backgroundColor).toBe("var(--background-secondary)");
      expect(probe.accordion).toMatchObject({
        backgroundColor: "var(--background-secondary)",
        color: "var(--foreground)",
        border: "1px solid var(--border-color)",
        borderRadius: "var(--radius-md)",
        "&.Mui-expanded": { borderColor: "var(--accent-border)" },
      });
      expect(probe.summary).toMatchObject({
        backgroundColor: "var(--background-secondary)",
        color: "var(--foreground)",
        "&.Mui-expanded": { borderBottom: "1px solid var(--border-color)" },
      });
      expect(probe.details).toEqual({
        backgroundColor: "var(--background-secondary)",
        color: "var(--foreground)",
      });
      expect(probe.primary).toBe("#06b26b");
    },
  );

  it("passes the preferred-colour-scheme media query to MUI", () => {
    mockUseMediaQuery.mockReturnValue(false);

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(mockUseMediaQuery).toHaveBeenCalledWith(
      "(prefers-color-scheme: dark)",
    );
  });
});
