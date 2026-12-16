"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import { APP_NAV_PAGES, PATHS, isActivePath } from "@/constants/path";
import NavList from "../NavList/NavList";

import styles from "./MobileTabBar.module.css";

/** The four destinations a phone gets one tap away; everything else is under "More". */
const MOBILE_TAB_PATHS: string[] = [
  PATHS.PROFILE,
  PATHS.EXPENSES,
  PATHS.LOANS,
  PATHS.INVESTMENTS,
];

const MOBILE_TABS = MOBILE_TAB_PATHS.map((to) =>
  APP_NAV_PAGES.find((page) => page.to === to),
).filter((page): page is NonNullable<typeof page> => Boolean(page));

const MobileTabBar = () => {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const openMore = useCallback(() => setIsMoreOpen(true), []);
  const closeMore = useCallback(() => setIsMoreOpen(false), []);

  const isOnTab = MOBILE_TABS.some((page) => isActivePath(pathname, page.to));

  return (
    <>
      <nav className={styles.bar} aria-label="Mobile navigation">
        {MOBILE_TABS.map((page) => {
          const Icon = page.icon;
          const active = isActivePath(pathname, page.to);
          return (
            <Link
              key={page.to}
              href={page.to}
              aria-current={active ? "page" : undefined}
              className={classnames(styles.link, { [styles.active]: active })}
            >
              <span className={styles.pill}>
                <Icon fontSize="small" />
              </span>
              <span className={styles.label}>{page.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={openMore}
          aria-haspopup="dialog"
          aria-expanded={isMoreOpen}
          className={classnames(styles.link, { [styles.active]: !isOnTab })}
        >
          <span className={styles.pill}>
            <AppsRoundedIcon fontSize="small" />
          </span>
          <span className={styles.label}>More</span>
        </button>
      </nav>

      <Drawer
        anchor="bottom"
        open={isMoreOpen}
        onClose={closeMore}
        PaperProps={{ className: styles.sheet }}
      >
        <div className={styles.sheetHandle} aria-hidden="true" />
        <div className={styles.sheetHeader}>
          <h2 className={styles.sheetTitle}>All pages</h2>
          <IconButton size="small" onClick={closeMore} aria-label="Close">
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </div>
        <NavList
          pages={APP_NAV_PAGES}
          pathname={pathname}
          onNavigate={closeMore}
          className={styles.sheetList}
        />
      </Drawer>
    </>
  );
};

export default MobileTabBar;
