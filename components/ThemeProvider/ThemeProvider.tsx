"use client";

import { ReactNode, useMemo } from "react";
import { ThemeProvider as TP, createTheme } from "@mui/material/styles";
import type { PaletteMode } from "@mui/material";
import useMediaQuery from "@mui/material/useMediaQuery";
import { inter } from "@/app/fonts";

/**
 * The two themes differ in exactly one place: the accordion border, which is
 * redundant on a dark surface. Everything else is shared so that a change to a
 * CSS variable cannot drift between light and dark.
 */
const buildTheme = (mode: PaletteMode) =>
  createTheme({
    palette: { mode },
    typography: {
      fontFamily: inter.style.fontFamily,
    },
    components: {
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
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
          },
        },
      },
      MuiAccordion: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--background-secondary)",
            color: "var(--foreground)",
            border: mode === "dark" ? "none" : "1px solid var(--border-color)",
            boxShadow: "var(--shadow-primary)",
            "&.Mui-expanded": {
              borderColor: "var(--border-color)",
            },
          },
        },
      },
      MuiAccordionSummary: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--background-secondary)",
            color: "var(--foreground)",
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
    [prefersDarkMode]
  );

  return <TP theme={theme}>{children}</TP>;
}
