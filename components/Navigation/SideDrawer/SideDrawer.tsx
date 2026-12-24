"use client";

import React from "react";
import classnames from "classnames";
import { useStoredState } from "uireload";
import Tooltip from "@mui/material/Tooltip";
import KeyboardDoubleArrowLeftRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowLeftRounded";
import KeyboardDoubleArrowRightRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowRightRounded";
import { IconButton } from "@/components/Elements";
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
  // Stored as 1 or 0. The server and the first client render both start open.
  const [stored, setStored] = useStoredState(DRAWER_COLLAPSED_KEY, 0);
  const collapsed = stored === 1;
  const toggle = () => setStored(collapsed ? 0 : 1);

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
            size="sm"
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
