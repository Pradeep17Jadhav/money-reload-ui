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
        default: mode === "dark" ? "#070c0a" : "#eef2ee",
        paper: mode === "dark" ? "#0f1714" : "#ffffff",
      },
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: inter.style.fontFamily,
      button: { textTransform: "none", fontWeight: 650, letterSpacing: 0 },
    },
    // Only for what is still drawn by MUI: the date pickers and tooltips. Everything else is a
    // uireload control, styled in `components/Elements`.
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          // v2: every button is a pill. Primary carries the green gradient and an inner
          // highlight; outlined reads as a white chip; text stays quiet.
          root: {
            borderRadius: "var(--radius-pill)",
            paddingInline: "20px",
            minHeight: 42,
            fontWeight: 650,
            transition:
              "background 150ms, box-shadow 150ms, transform 150ms, color 150ms",
            "&:active": { transform: "translateY(1px) scale(0.99)" },
          },
          sizeSmall: { minHeight: 34, paddingInline: "14px" },
          sizeLarge: { minHeight: 52, paddingInline: "28px", fontSize: "1rem" },
          containedPrimary: {
            background: "var(--gradient-button)",
            boxShadow: "var(--shadow-brand)",
            "&:hover": {
              background: "var(--gradient-button)",
              boxShadow: "var(--shadow-brand)",
              filter: "brightness(1.05)",
            },
          },
          outlined: {
            backgroundColor: "var(--surface-raised)",
            borderColor: "var(--border-color)",
            color: "var(--foreground)",
            boxShadow: "var(--shadow-xs)",
            "&:hover": {
              backgroundColor: "var(--surface-raised)",
              borderColor: "var(--accent-border)",
              color: "var(--primary-strong)",
            },
          },
          text: {
            "&:hover": { backgroundColor: "var(--accent-soft)" },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-sm)",
            transition: "background-color 150ms, color 150ms",
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          // Tonal, filled fields: no outline until hover/focus, then the brand ring.
          root: {
            borderRadius: "var(--radius-md)",
            backgroundColor: "var(--surface-input)",
            transition: "box-shadow 150ms, background-color 150ms",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "transparent",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--border-strong)",
            },
            "&.Mui-focused": {
              backgroundColor: "var(--surface-raised)",
              boxShadow: "var(--focus-ring)",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--primary)",
              borderWidth: "1px",
            },
            "&.Mui-error .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--loss)",
            },
          },
          input: {
            fontWeight: 550,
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
      MuiTooltip: {
        defaultProps: { arrow: true },
        styleOverrides: {
          tooltip: {
            backgroundColor: "#0a1511",
            color: "#ffffff",
            fontSize: "0.75rem",
            fontWeight: 600,
            borderRadius: "var(--radius-xs)",
            padding: "6px 10px",
          },
          arrow: { color: "#0a1511" },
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
      MuiBackdrop: {
        styleOverrides: {
          root: {
            "&:not(.MuiBackdrop-invisible)": {
              backgroundColor: "rgba(7, 18, 14, 0.45)",
              backdropFilter: "blur(4px)",
            },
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
