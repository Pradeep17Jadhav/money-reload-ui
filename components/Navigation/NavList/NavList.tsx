"use client";

import React from "react";
import Link from "next/link";
import classnames from "classnames";
import Tooltip from "@mui/material/Tooltip";
import { groupNavPages, isActivePath } from "@/constants/path";
import type { PrivatePage } from "@/constants/path";

import styles from "./NavList.module.css";

type Props = {
  pages: PrivatePage[];
  pathname: string | null;
  /** Icon-only rail: group titles hide and labels move into tooltips. */
  collapsed?: boolean;
  /** Called after a link is chosen, e.g. to close a sheet. */
  onNavigate?: () => void;
  /** `dark` for the ink sidebar, `light` for sheets on a white surface. */
  tone?: "light" | "dark";
  className?: string;
};

/**
 * The grouped list of workspace links shared by the side drawer, the mobile
 * "More" sheet and the app bar's mobile menu, so the three can never drift.
 */
const NavList = ({
  pages,
  pathname,
  collapsed = false,
  onNavigate,
  tone = "light",
  className,
}: Props) => (
  <div
    className={classnames(
      styles.list,
      { [styles.collapsed]: collapsed, [styles.dark]: tone === "dark" },
      className,
    )}
  >
    {groupNavPages(pages).map(({ group, pages: groupPages }) => (
      <div key={group} className={styles.group} role="group" aria-label={group}>
        <div className={styles.groupTitle} aria-hidden="true">
          {group}
        </div>
        {groupPages.map((page) => {
          const Icon = page.icon;
          const active = isActivePath(pathname, page.to);
          const link = (
            <Link
              key={page.to}
              href={page.to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              aria-label={collapsed ? page.label : undefined}
              className={classnames(styles.link, { [styles.active]: active })}
            >
              <span className={styles.iconWrap}>
                <Icon className={styles.icon} fontSize="small" />
              </span>
              <span className={styles.label}>{page.label}</span>
            </Link>
          );

          return collapsed ? (
            <Tooltip key={page.to} title={page.label} placement="right">
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </div>
    ))}
  </div>
);

export default NavList;
