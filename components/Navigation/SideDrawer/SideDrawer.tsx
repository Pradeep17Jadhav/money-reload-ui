"use client";

import React from "react";
import classnames from "classnames";
import { useStoredState } from "uireload";
import BrandMark from "@/components/BrandMark/BrandMark";
import { PATHS } from "@/constants/path";
import SidebarNav from "../SidebarNav/SidebarNav";

import styles from "./SideDrawer.module.css";

export const DRAWER_COLLAPSED_KEY = "moneyreload.drawer.collapsed";

/**
 * The desktop sidebar of the signed-in app: fixed to the viewport (it never scrolls with
 * the page), full height, on the ink surface. Collapses to an icon rail and remembers the
 * choice per browser. Hidden below 1024px, where the top bar's menu and the tab bar take over.
 */
const SideDrawer = () => {
  // Stored as 1 or 0. The server and the first client render both start open.
  const [stored, setStored] = useStoredState(DRAWER_COLLAPSED_KEY, 0);
  const collapsed = stored === 1;

  return (
    <aside
      className={classnames(styles.drawer, { [styles.collapsed]: collapsed })}
      aria-label="Primary navigation"
      data-collapsed={collapsed}
    >
      <SidebarNav
        collapsed={collapsed}
        collapsible
        onCollapsedChange={(next) => setStored(next ? 1 : 0)}
        header={
          <div className={styles.brand}>
            <BrandMark
              tone="onDark"
              href={PATHS.OVERVIEW}
              iconOnly={collapsed}
            />
          </div>
        }
      />
    </aside>
  );
};

export default SideDrawer;
