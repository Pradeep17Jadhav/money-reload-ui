"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BottomNav } from "uireload";
import AppsFilledIcon from "uireload/icons/AppsFilled";
import CloseIcon from "uireload/icons/Close";
import { Drawer, IconButton } from "@/components/Elements";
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

  const currentTab = MOBILE_TABS.find((page) => isActivePath(pathname, page.to));

  return (
    <>
      <BottomNav
        className={styles.bar}
        label="Mobile navigation"
        linkComponent={Link}
        current={currentTab?.to ?? ""}
        items={[
          ...MOBILE_TABS.map(({ to, label, icon: Icon }) => ({
            id: to,
            label,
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
        <div className={styles.sheetHandle} aria-hidden="true" />
        <div className={styles.sheetHeader}>
          <h2 className={styles.sheetTitle}>All pages</h2>
          <IconButton size="sm" onClick={closeMore} aria-label="Close">
            <CloseIcon size="1.25rem" />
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
