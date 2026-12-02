"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import { NAVIGATION_PAGES } from "@/constants/path";

import styles from "./MobileTabBar.module.css";

const MobileTabBar = () => {
  const pathname = usePathname();

  return (
    <nav className={styles.bar} aria-label="Mobile navigation">
      {NAVIGATION_PAGES.slice(0, 8).map((page) => {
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
