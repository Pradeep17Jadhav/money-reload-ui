"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import classnames from "classnames";
import CloseIcon from "uireload/icons/Close";
import DashboardOutlinedIcon from "uireload/icons/DashboardOutlined";
import MenuIcon from "uireload/icons/Menu";
import { Drawer, IconButton } from "@/components/Elements";
import BrandMark from "@/components/BrandMark/BrandMark";
import CurrencySelector from "@/components/CurrencySelector/CurrencySelector";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import AuthMenu from "@/components/AuthMenu/AuthMenu";
import ToolsMenu from "@/components/ToolsMenu/ToolsMenu";
import NavList from "@/components/Navigation/NavList/NavList";
import SearchTrigger from "@/components/CommandPalette/SearchTrigger";
import { useAuth } from "@/contexts/authContext";
import {
  APP_NAV_PAGES,
  PATHS,
  isActivePath,
  isAppRoute,
} from "@/constants/path";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import { AnalyticsEventType, trackEvent } from "@/helpers/analytics";

import styles from "./AppBar.module.css";

const AppBar = () => {
  const { status } = useAuth();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isAuthenticated = status === "authenticated";

  const brandHref = isAuthenticated ? PATHS.OVERVIEW : PATHS.HOME_PAGE;

  const toolPages = useToolLinks();

  const openMenu = useCallback(() => setIsMenuOpen(true), []);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  const handleMenuNavigate = useCallback(() => {
    trackEvent(AnalyticsEventType.APPBAR_NAVIGATION);
    setIsMenuOpen(false);
  }, []);

  // A route change always closes the mobile menu.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  return (
    <header className={styles.appbarContainer}>
      <div className={styles.appbarToolbar}>
        <div className={styles.logoContainer}>
          <BrandMark href={brandHref} />
        </div>

        <nav className={styles.navLinkContainer} aria-label="Main">
          {isAuthenticated ? (
            <div className={styles.linkStrip}>
              <Link
                href={PATHS.OVERVIEW}
                className={classnames(styles.navLink, {
                  [styles.activeNavLink]: isAppRoute(pathname),
                })}
              >
                <DashboardOutlinedIcon size="1.25rem" />
                Dashboard
              </Link>
            </div>
          ) : null}
          <ToolsMenu items={toolPages} activePath={pathname ?? ""} />
        </nav>

        <div className={styles.actions}>
          <SearchTrigger variant="icon" />
          <ThemeToggle appearance="toggle" />
          <div className={styles.desktopOnly}>
            <CurrencySelector />
          </div>
          <div className={styles.desktopOnly}>
            <AuthMenu variant="bar" />
          </div>
          <IconButton
            className={styles.menuButton}
            aria-label="Open menu"
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
            onClick={openMenu}
          >
            <MenuIcon size="1.5rem" />
          </IconButton>
        </div>
      </div>

      <Drawer
        id="mobile-menu"
        placement="inline-end"
        label="Menu"
        open={isMenuOpen}
        onClose={closeMenu}
        className={styles.sheet}
      >
        <div className={styles.sheetHeader}>
          <BrandMark href={brandHref} onClick={closeMenu} />
          <IconButton aria-label="Close menu" onClick={closeMenu} size="sm">
            <CloseIcon size="1.5rem" />
          </IconButton>
        </div>

        <div className={styles.sheetBody}>
          <section aria-label="Tools">
            <h2 className={styles.sheetSectionTitle}>Tools</h2>
            <ul className={styles.sheetTools}>
              {toolPages.map((tool) => {
                const Icon = tool.icon;
                const active = isActivePath(pathname, tool.to);
                return (
                  <li key={tool.to}>
                    <Link
                      href={tool.to}
                      onClick={handleMenuNavigate}
                      aria-current={active ? "page" : undefined}
                      className={classnames(styles.sheetTool, {
                        [styles.sheetToolActive]: active,
                      })}
                    >
                      <span className={styles.sheetToolIcon}>
                        <Icon size="1.25rem" />
                      </span>
                      {tool.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {isAuthenticated ? (
            <section
              aria-label="Your workspace"
              className={styles.sheetSection}
            >
              <h2 className={styles.sheetSectionTitle}>Your workspace</h2>
              <NavList
                pages={APP_NAV_PAGES}
                pathname={pathname}
                onNavigate={handleMenuNavigate}
              />
            </section>
          ) : null}

          <section aria-label="Currency" className={styles.sheetSection}>
            <h2 className={styles.sheetSectionTitle}>Currency</h2>
            <CurrencySelector />
          </section>
        </div>

        <div className={styles.sheetFooter}>
          <AuthMenu variant="sheet" onNavigate={closeMenu} />
        </div>
      </Drawer>
    </header>
  );
};

export default AppBar;
