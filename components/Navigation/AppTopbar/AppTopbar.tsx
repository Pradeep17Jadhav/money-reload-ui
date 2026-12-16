"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import BrandMark from "@/components/BrandMark/BrandMark";
import CurrencySelector from "@/components/CurrencySelector/CurrencySelector";
import AuthMenu from "@/components/AuthMenu/AuthMenu";
import SearchTrigger from "@/components/CommandPalette/SearchTrigger";
import ToolsMenu from "@/components/ToolsMenu/ToolsMenu";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import QuickLinks from "../QuickLinks/QuickLinks";
import SidebarNav from "../SidebarNav/SidebarNav";

import styles from "./AppTopbar.module.css";

/**
 * The signed-in top bar: search (the command palette) front and centre, a row of quick
 * links to the busiest pages, then currency and the account menu. On phones and tablets it
 * also carries the logo and the menu button that slides the full sidebar in.
 */
const AppTopbar = () => {
  const pathname = usePathname();
  const tools = useToolLinks();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  return (
    <header className={styles.bar}>
      <div className={styles.mobileStart}>
        <IconButton
          aria-label="Open menu"
          aria-controls="app-menu"
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <MenuRoundedIcon />
        </IconButton>
        <BrandMark />
      </div>

      <div className={styles.search}>
        <SearchTrigger className={styles.searchField} />
        <SearchTrigger variant="icon" className={styles.searchIcon} />
      </div>

      <ToolsMenu
        items={tools}
        activePath={pathname ?? ""}
        label="Calculators"
        align="bar"
        className={styles.calculators}
      />

      <QuickLinks className={styles.quickLinks} />

      <div className={styles.actions}>
        <CurrencySelector />
        <AuthMenu variant="bar" />
      </div>

      <Drawer
        id="app-menu"
        anchor="left"
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        PaperProps={{ className: styles.sheet }}
      >
        <div className={styles.sheetHeader}>
          <BrandMark tone="onDark" onClick={() => setIsMenuOpen(false)} />
          <IconButton
            aria-label="Close menu"
            onClick={() => setIsMenuOpen(false)}
            className={styles.sheetClose}
          >
            <CloseRoundedIcon />
          </IconButton>
        </div>
        <div className={styles.sheetBody}>
          <SidebarNav onNavigate={() => setIsMenuOpen(false)} />
        </div>
      </Drawer>
    </header>
  );
};

export default AppTopbar;
