"use client";

import React, { useCallback, useEffect, useState } from "react";
import classnames from "classnames";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import KeyboardDoubleArrowLeftRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowLeftRounded";
import KeyboardDoubleArrowRightRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowRightRounded";
import BrandMark from "@/components/BrandMark/BrandMark";
import SidebarNav from "../SidebarNav/SidebarNav";

import styles from "./SideDrawer.module.css";

export const DRAWER_COLLAPSED_KEY = "moneyreload.drawer.collapsed";

/**
 * The desktop sidebar of the signed-in app: fixed to the viewport (it never scrolls with
 * the page), full height, on the ink surface. Collapses to an icon rail and remembers the
 * choice per browser. Hidden below 1024px, where the top bar's menu and the tab bar take over.
 */
const SideDrawer = () => {
  // Read after mount so the server and first client render agree.
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(DRAWER_COLLAPSED_KEY) === "1");
    } catch {
      // Storage can be unavailable (private mode); the drawer simply starts open.
    }
  }, []);

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(DRAWER_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // Not persisted; still toggles for this visit.
      }
      return next;
    });
  }, []);

  const toggleLabel = collapsed ? "Expand navigation" : "Collapse navigation";

  return (
    <aside
      className={classnames(styles.drawer, { [styles.collapsed]: collapsed })}
      aria-label="Primary navigation"
      data-collapsed={collapsed}
    >
      <div className={styles.brand}>
        <BrandMark tone="onDark" iconOnly={collapsed} />
      </div>
      <div className={styles.scroll}>
        <SidebarNav collapsed={collapsed} />
      </div>
      <div className={styles.footer}>
        <Tooltip title={toggleLabel} placement="right">
          <IconButton
            size="small"
            onClick={toggle}
            aria-label={toggleLabel}
            className={styles.toggle}
          >
            {collapsed ? (
              <KeyboardDoubleArrowRightRoundedIcon fontSize="small" />
            ) : (
              <KeyboardDoubleArrowLeftRoundedIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>
      </div>
    </aside>
  );
};

export default SideDrawer;
