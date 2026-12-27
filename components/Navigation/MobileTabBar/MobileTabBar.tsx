"use client";

import React, { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import { BottomNav } from "uireload";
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

/** The destinations a phone gets one tap away. Every other page opens by swiping the bar up. */
const MOBILE_TAB_PATHS: string[] = [
  PATHS.PROFILE,
  PATHS.DUES,
  PATHS.EXPENSES,
  PATHS.INVESTMENTS,
];

/** Names for the tabs, where the page's own name differs or is too long for a tab. */
const TAB_LABELS: Record<string, string> = {
  [PATHS.PROFILE]: "Overview",
};

/** How far up the bar a swipe must travel to open every page. */
const SWIPE_UP_PX = 40;
/** How far down the "All pages" drawer a swipe must travel to close it. */
const SWIPE_DOWN_PX = 60;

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

/** Pages that are not in the navigation lists yet, so they carry their own label and icon. */
const EXTRA_TABS = [
  { to: "/calculators", label: "Calculators", icon: CalculateIcon },
];

const MOBILE_TABS = MOBILE_TAB_PATHS.map(
  (to) =>
    APP_NAV_PAGES.find((page) => page.to === to) ??
    EXTRA_TABS.find((page) => page.to === to),
)
  .concat(EXTRA_TABS.filter((page) => !MOBILE_TAB_PATHS.includes(page.to)))
  .filter((page): page is NonNullable<typeof page> => Boolean(page));

const MobileTabBar = () => {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const openMore = useCallback(() => setIsMoreOpen(true), []);
  const closeMore = useCallback(() => setIsMoreOpen(false), []);

  /** A swipe up from the bar opens every page. */
  const swipeStartY = useRef<number | null>(null);
  const onTouchStart = useCallback((event: React.TouchEvent) => {
    swipeStartY.current = event.touches[0]?.clientY ?? null;
  }, []);
  const onTouchEnd = useCallback(
    (event: React.TouchEvent) => {
      const start = swipeStartY.current;
      const end = event.changedTouches[0]?.clientY;
      swipeStartY.current = null;
      if (start !== null && end !== undefined && start - end >= SWIPE_UP_PX) {
        openMore();
      }
    },
    [openMore],
  );

  /** A swipe down closes "All pages", from its header or from its list while the list is at the top. */
  const listRef = useRef<HTMLElement>(null);
  const sheetSwipe = useRef<{ y: number; canClose: boolean } | null>(null);
  const onSheetTouchStart = useCallback(
    (event: React.TouchEvent, isHeader: boolean) => {
      const list = listRef.current;
      sheetSwipe.current = {
        y: event.touches[0]?.clientY ?? 0,
        canClose: isHeader || (list?.scrollTop ?? 0) <= 0,
      };
    },
    [],
  );
  const onSheetTouchEnd = useCallback(
    (event: React.TouchEvent) => {
      const start = sheetSwipe.current;
      const end = event.changedTouches[0]?.clientY;
      sheetSwipe.current = null;
      if (start?.canClose && end !== undefined && end - start.y >= SWIPE_DOWN_PX) {
        closeMore();
      }
    },
    [closeMore],
  );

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
      <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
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
        ]}
      />
      </div>

      <Drawer
        placement="block-end"
        label="All pages"
        open={isMoreOpen}
        onClose={closeMore}
        className={styles.sheet}
      >
        <div
          className={styles.sheetHeader}
          onTouchStart={(event) => onSheetTouchStart(event, true)}
          onTouchEnd={onSheetTouchEnd}
        >
          <h2 className={styles.sheetTitle}>All pages</h2>
          <IconButton size="sm" onClick={closeMore} aria-label="Close">
            <CloseIcon size="1.25rem" />
          </IconButton>
        </div>
        <nav
          ref={listRef}
          className={styles.sheetList}
          aria-label="Workspace pages"
          onTouchStart={(event) => onSheetTouchStart(event, false)}
          onTouchEnd={onSheetTouchEnd}
        >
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
