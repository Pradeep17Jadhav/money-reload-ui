"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { APP_NAV_PAGES } from "@/constants/path";
import { toolNavPages } from "@/constants/tools";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import NavList from "../NavList/NavList";

type Props = {
  collapsed?: boolean;
  onNavigate?: () => void;
};

/**
 * Everything the signed-in sidebar links to: the workspace pages, then one entry for the
 * calculators hub. Individual calculators live in the topbar launcher and the palette.
 * Shared by the fixed desktop sidebar and the mobile slide-over so they cannot drift.
 */
const SidebarNav = ({ collapsed = false, onNavigate }: Props) => {
  const pathname = usePathname();
  const tools = useToolLinks();
  const pages = useMemo(
    () => [...APP_NAV_PAGES, ...toolNavPages(tools)],
    [tools],
  );

  return (
    <NavList
      pages={pages}
      pathname={pathname}
      collapsed={collapsed}
      onNavigate={onNavigate}
      tone="dark"
    />
  );
};

export default SidebarNav;
