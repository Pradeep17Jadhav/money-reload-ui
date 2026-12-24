"use client";

import type { ComponentProps } from "react";
import { usePathname } from "next/navigation";
import GridViewFilledIcon from "uireload/icons/GridViewFilled";
import { APP_NAV_PAGES, type PrivatePage } from "@/constants/path";
import NavList from "../NavList/NavList";

/**
 * The calculators get one sidebar entry: listing two dozen of them here would bury the
 * workspace pages. The full list lives in the top bar's Calculators menu, the Ctrl+K search
 * and the calculators page.
 */
export const CALCULATORS_NAV_PAGE: PrivatePage = {
  to: "/calculators",
  label: "Calculators",
  tooltip: "Every calculator, by category",
  group: "Tools",
  icon: GridViewFilledIcon,
};

const PAGES = [...APP_NAV_PAGES, CALCULATORS_NAV_PAGE];

type Props = Omit<ComponentProps<typeof NavList>, "pages" | "pathname" | "tone">;

/**
 * Everything the signed-in sidebar links to: the workspace pages, then the calculators page.
 * Shared by the fixed desktop sidebar and the mobile slide-over so they cannot drift.
 */
const SidebarNav = (props: Props) => (
  <NavList {...props} pages={PAGES} pathname={usePathname()} tone="dark" />
);

export default SidebarNav;
