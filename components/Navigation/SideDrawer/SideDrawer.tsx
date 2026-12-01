"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import { NAVIGATION_PAGES } from "@/constants/path";

import styles from "./SideDrawer.module.css";

const SideDrawer = () => {
  const pathname = usePathname();

  const groups = NAVIGATION_PAGES.reduce<Record<string, typeof NAVIGATION_PAGES>>((acc, page) => {
    (acc[page.group] ??= []).push(page);
    return acc;
  }, {});

  return (
    <aside className={styles.drawer} aria-label="Primary navigation">
      {Object.entries(groups).map(([group, pages]) => (
        <div key={group} className={styles.group}>
          <div className={styles.groupTitle}>{group}</div>
          {pages.map((page) => (
            <Link
              key={page.to}
              href={page.to}
              className={classnames(styles.link, {
                [styles.active]: pathname === page.to || pathname.startsWith(`${page.to}/`),
              })}
            >
              {page.label}
            </Link>
          ))}
        </div>
      ))}
    </aside>
  );
};

export default SideDrawer;
