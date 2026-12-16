"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import KeyboardDoubleArrowLeftRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowLeftRounded";
import KeyboardDoubleArrowRightRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowRightRounded";
import { APP_NAV_PAGES } from "@/constants/path";
import NavList from "../NavList/NavList";

import styles from "./SideDrawer.module.css";

export const DRAWER_COLLAPSED_KEY = "moneyreload.drawer.collapsed";

/**
 * The desktop workspace navigation. Collapses to an icon rail; the choice is
 * remembered per browser. Hidden below 1024px, where the tab bar takes over.
 */
const SideDrawer = () => {
  const pathname = usePathname();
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
      <div className={styles.scroll}>
        <NavList
          pages={APP_NAV_PAGES}
          pathname={pathname}
          collapsed={collapsed}
        />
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
