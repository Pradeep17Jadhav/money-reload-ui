"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import classnames from "classnames";
import { SideNav, type SideNavProps } from "uireload";
import { groupNavPages, isActivePath } from "@/constants/path";
import type { PrivatePage } from "@/constants/path";

import styles from "./NavList.module.css";

type Props = Pick<
  SideNavProps,
  | "className"
  | "collapsed"
  | "collapsible"
  | "header"
  | "label"
  | "onCollapsedChange"
> & {
  pages: PrivatePage[];
  pathname: string | null;
  /** Called after a link is chosen, e.g. to close a sheet. */
  onNavigate?: () => void;
  /** `dark` for the ink sidebar, `light` for sheets on a white surface. */
  tone?: "light" | "dark";
};

const MESSAGES = {
  "sideNav.collapse": "Collapse navigation",
  "sideNav.expand": "Expand navigation",
};

/**
 * The grouped list of workspace links shared by the side drawer, the mobile
 * "More" sheet and the app bar's mobile menu, so the three can never drift.
 */
const NavList = ({
  pages,
  pathname,
  onNavigate,
  tone = "light",
  label = "Workspace pages",
  className,
  ...sideNav
}: Props) => {
  const items = useMemo(
    () =>
      groupNavPages(pages).map(({ group, pages: groupPages }) => ({
        type: "group" as const,
        id: group,
        label: group,
        items: groupPages.map(({ to, label: pageLabel, icon: Icon }) => ({
          id: to,
          label: pageLabel,
          href: to,
          icon: <Icon />,
        })),
      })),
    [pages],
  );

  return (
    <SideNav
      {...sideNav}
      items={items}
      current={pages.find((page) => isActivePath(pathname, page.to))?.to}
      label={label}
      linkComponent={Link}
      messages={MESSAGES}
      onNavigate={onNavigate}
      className={classnames(
        styles.list,
        { [styles.dark]: tone === "dark" },
        className,
      )}
    />
  );
};

export default NavList;
