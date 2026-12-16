"use client";

import { ReactNode, useMemo } from "react";
import { ThemeProvider as TP, createTheme } from "@mui/material/styles";
import type { PaletteMode } from "@mui/material";
import useMediaQuery from "@mui/material/useMediaQuery";
import { inter } from "@/app/fonts";

/** The brand green. The only colour the v2 revamp keeps verbatim from v1. */
export const BRAND_PRIMARY = "#06b26b";

/**
 * One theme builder for both colour schemes.
 *
 * Every override reads the CSS variables from `app/globals.css`, so MUI controls and the
 * CSS Modules can never drift apart: light and dark differ in the variables, not here.
 * The palette itself is only given the brand colours MUI needs to compute its own
 * hover/contrast shades for components that do not read the variables.
 */
export const buildTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: BRAND_PRIMARY,
        dark: "#05975b",
        light: "#3fc98e",
        contrastText: "#ffffff",
      },
      error: { main: "#f04438" },
      success: { main: "#12b76a" },
      warning: { main: "#f79009" },
      info: { main: "#2e90fa" },
      background: {
        default: mode === "dark" ? "#0b0e13" : "#f5f7fa",
        paper: mode === "dark" ? "#12171f" : "#ffffff",
      },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: inter.style.fontFamily,
      button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-md)",
            paddingInline: "16px",
            transition:
              "background-color 150ms, box-shadow 150ms, transform 150ms",
            "&:active": { transform: "translateY(1px)" },
          },
          containedPrimary: {
            boxShadow: "var(--shadow-brand)",
            "&:hover": { boxShadow: "var(--shadow-brand)" },
          },
          outlined: {
            borderColor: "var(--border-strong)",
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-md)",
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-md)",
            backgroundColor: "var(--surface-raised)",
            transition: "box-shadow 150ms",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--border-strong)",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--primary-light)",
            },
            "&.Mui-focused": {
              boxShadow: "var(--focus-ring)",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--primary)",
              borderWidth: "1px",
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: "var(--foreground-secondary)",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
          rounded: {
            borderRadius: "var(--radius-lg)",
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            marginTop: "6px",
            border: "1px solid var(--border-color)",
            boxShadow: "var(--shadow-md)",
            borderRadius: "var(--radius-md)",
          },
          list: {
            padding: "6px",
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-sm)",
            fontSize: "0.9rem",
            minHeight: "38px",
            "&.Mui-selected": {
              backgroundColor: "var(--accent-soft)",
            },
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            border: "1px solid var(--border-color)",
            boxShadow: "var(--shadow-md)",
          },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
        styleOverrides: {
          tooltip: {
            backgroundColor: "#101828",
            color: "#ffffff",
            fontSize: "0.75rem",
            fontWeight: 500,
            borderRadius: "var(--radius-sm)",
            padding: "6px 10px",
          },
          arrow: { color: "#101828" },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-pill)",
            fontWeight: 500,
          },
        },
      },
      MuiSlider: {
        styleOverrides: {
          root: {
            height: 6,
            color: "var(--primary)",
          },
          rail: {
            backgroundColor: "var(--border-strong)",
            opacity: 1,
          },
          thumb: {
            width: 18,
            height: 18,
            backgroundColor: "var(--surface-raised)",
            border: "3px solid var(--primary)",
            boxShadow: "var(--shadow-sm)",
            "&:hover, &.Mui-focusVisible": {
              boxShadow: "var(--focus-ring)",
            },
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            "&.Mui-checked + .MuiSwitch-track": {
              opacity: 1,
            },
          },
          track: {
            borderRadius: 999,
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-sm)",
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            height: 3,
            borderRadius: 3,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            minHeight: 44,
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            borderColor: "var(--border-color)",
            "&.Mui-selected": {
              backgroundColor: "var(--accent-soft)",
              color: "var(--primary)",
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: "var(--radius-xl)",
            border: "1px solid var(--border-color)",
            boxShadow: "var(--shadow-lg)",
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontWeight: 700,
            letterSpacing: "-0.015em",
          },
        },
      },
      MuiPaginationItem: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-sm)",
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--background-secondary)",
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--background-secondary)",
            borderBottomColor: "var(--border-color)",
          },
          head: {
            color: "var(--foreground-secondary)",
            fontWeight: 600,
            fontSize: "0.78rem",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          },
        },
      },
      MuiAccordion: {
        defaultProps: { disableGutters: true },
        styleOverrides: {
          root: {
            backgroundColor: "var(--background-secondary)",
            color: "var(--foreground)",
            border: "1px solid var(--border-color)",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow-xs)",
            overflow: "hidden",
            "&::before": { display: "none" },
            "&.Mui-expanded": {
              borderColor: "var(--accent-border)",
            },
          },
        },
      },
      MuiAccordionSummary: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--background-secondary)",
            color: "var(--foreground)",
            fontWeight: 600,
            "&.Mui-expanded": {
              borderBottom: "1px solid var(--border-color)",
            },
          },
        },
      },
      MuiAccordionDetails: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--background-secondary)",
            color: "var(--foreground)",
          },
        },
      },
    },
  });

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
  const theme = useMemo(
    () => buildTheme(prefersDarkMode ? "dark" : "light"),
    [prefersDarkMode],
  );

  return <TP theme={theme}>{children}</TP>;
}
