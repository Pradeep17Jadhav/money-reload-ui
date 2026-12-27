"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import CloseIcon from "uireload/icons/Close";
import MenuIcon from "uireload/icons/Menu";
import { Drawer, IconButton } from "@/components/Elements";
import BrandMark from "@/components/BrandMark/BrandMark";
import CurrencySelector from "@/components/CurrencySelector/CurrencySelector";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import AuthMenu from "@/components/AuthMenu/AuthMenu";
import SearchTrigger from "@/components/CommandPalette/SearchTrigger";
import ToolsMenu from "@/components/ToolsMenu/ToolsMenu";
import { PATHS } from "@/constants/path";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import QuickLinks from "../QuickLinks/QuickLinks";
import SidebarNav from "../SidebarNav/SidebarNav";

import styles from "./AppTopbar.module.css";

/**
 * The signed-in top bar: search (the command palette) front and centre, a row of quick
 * links to the busiest pages, then currency and the account menu. On phones and tablets it
 * also carries the logo and the menu button that slides the full sidebar in, and the currency is
 * on the profile page only.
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
          className={styles.menuButton}
          aria-label="Open menu"
          aria-controls="app-menu"
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <MenuIcon size="1.5rem" />
        </IconButton>
        <BrandMark href={PATHS.OVERVIEW} />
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
        <ThemeToggle appearance="toggle" />
        <div className={styles.currency}>
          <CurrencySelector />
        </div>
        <AuthMenu variant="bar" />
      </div>

      <Drawer
        id="app-menu"
        placement="inline-start"
        label="Menu"
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        className={styles.sheet}
      >
        <div className={styles.sheetHeader}>
          <BrandMark
            tone="onDark"
            href={PATHS.OVERVIEW}
            onClick={() => setIsMenuOpen(false)}
          />
          <IconButton
            aria-label="Close menu"
            onClick={() => setIsMenuOpen(false)}
            className={styles.sheetClose}
          >
            <CloseIcon size="1.5rem" />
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
