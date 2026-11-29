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
      data-outline={JSON.stringify(
        overrides.MuiOutlinedInput?.styleOverrides?.root ?? {}
      )}
      data-table={JSON.stringify(overrides.MuiTable?.styleOverrides?.root ?? {})}
      data-cell={JSON.stringify(overrides.MuiTableCell?.styleOverrides?.root ?? {})}
      data-accordion={JSON.stringify(overrides.MuiAccordion?.styleOverrides?.root ?? {})}
      data-accordion-summary={JSON.stringify(
        overrides.MuiAccordionSummary?.styleOverrides?.root ?? {}
      )}
      data-accordion-details={JSON.stringify(
        overrides.MuiAccordionDetails?.styleOverrides?.root ?? {}
      )}
    />
  );
};

const readProbe = () => {
  const probe = screen.getByTestId("theme-probe");

  return {
    mode: probe.getAttribute("data-mode"),
    font: probe.getAttribute("data-font"),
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
    "keeps the %s theme contract for every MUI override",
    (mode) => {
      mockUseMediaQuery.mockReturnValue(mode === "dark");

      render(
        <ThemeProvider>
          <ThemeProbe />
        </ThemeProvider>
      );

      const probe = readProbe();

      expect(probe.mode).toBe(mode);
      expect(probe.font).toBe("Inter");
      expect(probe.outline).toEqual({
        "& .MuiOutlinedInput-notchedOutline": {
          borderRadius: "0",
          borderColor: "var(--border-color)",
        },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--primary-light)",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--primary)",
          color: "#fff !important",
        },
      });
      // Both modes are expected to use the theme token here. The light theme used to
      // pass the bare string `"background-secondary"`, which CSS ignores; the unified
      // builder makes the two modes agree without changing the rendered colour.
      expect(probe.table.backgroundColor).toBe("var(--background-secondary)");
      expect(probe.cell.backgroundColor).toBe("var(--background-secondary)");
      expect(probe.accordion).toMatchObject({
        backgroundColor: "var(--background-secondary)",
        color: "var(--foreground)",
        boxShadow: "var(--shadow-primary)",
        "&.Mui-expanded": { borderColor: "var(--border-color)" },
      });
      expect(probe.summary).toEqual({
        backgroundColor: "var(--background-secondary)",
        color: "var(--foreground)",
        "&.Mui-expanded": { borderBottom: "1px solid var(--border-color)" },
      });
      expect(probe.details).toEqual({
        backgroundColor: "var(--background-secondary)",
        color: "var(--foreground)",
      });
      // The only intentional difference between the two themes.
      expect(probe.accordion.border).toBe(
        mode === "dark" ? "none" : "1px solid var(--border-color)"
      );
    }
  );

  it("passes the preferred-colour-scheme media query to MUI", () => {
    mockUseMediaQuery.mockReturnValue(false);

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(mockUseMediaQuery).toHaveBeenCalledWith("(prefers-color-scheme: dark)");
  });
});
