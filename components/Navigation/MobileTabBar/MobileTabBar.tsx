"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import { NAVIGATION_PAGES, PATHS } from "@/constants/path";

import styles from "./MobileTabBar.module.css";

const MOBILE_TAB_PATHS = [
  PATHS.INVESTMENTS,
  PATHS.EXPENSES,
  PATHS.RECURRING_DUES,
  PATHS.CREDIT_CARDS,
  PATHS.FD,
] as const;

const MOBILE_TAB_LABELS: Partial<Record<string, string>> = {
  [PATHS.FD]: "FDs",
  [PATHS.CREDIT_CARDS]: "Credit Cards",
  [PATHS.RECURRING_DUES]: "Recurring",
};

const MOBILE_TABS = MOBILE_TAB_PATHS.map((to) => {
  const page = NAVIGATION_PAGES.find((item) => item.to === to);
  if (!page) return null;
  return { ...page, label: MOBILE_TAB_LABELS[to] ?? page.label };
}).filter((page): page is NonNullable<typeof page> => Boolean(page));

const MobileTabBar = () => {
  const pathname = usePathname();

  return (
    <nav className={styles.bar} aria-label="Mobile navigation">
      {MOBILE_TABS.map((page) => {
        const Icon = page.icon;
        return (
          <Link
            key={page.to}
            href={page.to}
            className={classnames(styles.link, {
              [styles.active]: pathname === page.to || pathname.startsWith(`${page.to}/`),
            })}
          >
            <Icon fontSize="small" />
            <span className={styles.label}>{page.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileTabBar;
