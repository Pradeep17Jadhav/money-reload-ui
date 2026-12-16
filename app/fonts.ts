import { Inter, Manrope } from "next/font/google";

/**
 * One font instance for the document and for MUI's typography theme.
 * Declaring it twice created two font-family names for the same face.
 */
export const inter = Inter({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

/** The display face for headings and big figures (exposed as `--font-manrope`). */
export const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
});
