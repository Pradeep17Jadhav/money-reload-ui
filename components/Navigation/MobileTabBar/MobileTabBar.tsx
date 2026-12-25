"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import { BottomNav } from "uireload";
import AppsFilledIcon from "uireload/icons/AppsFilled";
import CloseIcon from "uireload/icons/Close";
import { Drawer, IconButton } from "@/components/Elements";
import CalculateIcon from "uireload/icons/CalculatorOutlined";
import {
  APP_NAV_PAGES,
  NAVIGATION_PAGES,
  PATHS,
  groupNavPages,
  isActivePath,
} from "@/constants/path";

import styles from "./MobileTabBar.module.css";

/** The four destinations a phone gets one tap away; everything else is under "More". */
const MOBILE_TAB_PATHS: string[] = [
  PATHS.PROFILE,
  PATHS.EXPENSES,
  PATHS.LOANS,
  PATHS.INVESTMENTS,
];

/** Shorter names, for the pages whose own name does not fit under a tab. */
const TAB_LABELS: Record<string, string> = {
  [PATHS.INVESTMENTS]: "Invest",
};

/**
 * Every page, by group, the way to the calculators, which have no group of their own, and the links of
 * the footer, which is not shown at this width. The
 * overview is alone in its group and has a tab already.
 */
const SHEET_GROUPS = [
  ...groupNavPages(
    APP_NAV_PAGES.filter((page) => page.to !== PATHS.PROFILE),
  ).map(({ group, pages }) => ({
    group: group as string,
    pages: pages.map(({ to, label, icon }) => ({ to, label, icon })),
  })),
  {
    group: "Tools",
    pages: [{ to: "/calculators", label: "Calculators", icon: CalculateIcon }],
  },
  {
    group: "About",
    pages: NAVIGATION_PAGES.filter((page) => page.group === "General").map(
      ({ to, label, icon }) => ({ to, label, icon }),
    ),
  },
];

const MOBILE_TABS = MOBILE_TAB_PATHS.map((to) =>
  APP_NAV_PAGES.find((page) => page.to === to),
).filter((page): page is NonNullable<typeof page> => Boolean(page));

const MobileTabBar = () => {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const openMore = useCallback(() => setIsMoreOpen(true), []);
  const closeMore = useCallback(() => setIsMoreOpen(false), []);

  /** Pressing the tab of the page that is open goes back to its top. */
  const scrollUpIfHere = useCallback(
    (to: string) => {
      if (to === pathname) window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [pathname],
  );

  const currentTab = MOBILE_TABS.find((page) =>
    isActivePath(pathname, page.to),
  );

  return (
    <>
      <BottomNav
        className={classnames(styles.bar, { [styles.elsewhere]: !currentTab })}
        data-tab-bar=""
        onNavigate={scrollUpIfHere}
        label="Mobile navigation"
        linkComponent={Link}
        current={currentTab?.to ?? ""}
        items={[
          ...MOBILE_TABS.map(({ to, label, icon: Icon }) => ({
            id: to,
            label: TAB_LABELS[to] ?? label,
            href: to,
            icon: <Icon />,
          })),
          {
            id: "more",
            label: "More",
            icon: <AppsFilledIcon />,
            expanded: isMoreOpen,
            onSelect: openMore,
          },
        ]}
      />

      <Drawer
        placement="block-end"
        label="All pages"
        open={isMoreOpen}
        onClose={closeMore}
        className={styles.sheet}
      >
        <div className={styles.sheetHeader}>
          <h2 className={styles.sheetTitle}>All pages</h2>
          <IconButton size="sm" onClick={closeMore} aria-label="Close">
            <CloseIcon size="1.25rem" />
          </IconButton>
        </div>
        <nav className={styles.sheetList} aria-label="Workspace pages">
          {SHEET_GROUPS.map(({ group, pages }) => (
            <section key={group} className={styles.group} aria-label={group}>
              <h3 className={styles.groupTitle}>{group}</h3>
              <ul className={styles.tiles}>
                {pages.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <Link
                      href={to}
                      className={styles.tile}
                      aria-current={
                        isActivePath(pathname, to) ? "page" : undefined
                      }
                      onClick={closeMore}
                    >
                      <Icon size="1.5rem" aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </Drawer>
    </>
  );
};

export default MobileTabBar;
