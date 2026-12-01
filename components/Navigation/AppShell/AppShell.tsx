"use client";

import React from "react";
import SideDrawer from "../SideDrawer/SideDrawer";
import MobileTabBar from "../MobileTabBar/MobileTabBar";
import MobilePageShell from "../MobilePageShell/MobilePageShell";

import styles from "./AppShell.module.css";

type Props = {
  children: React.ReactNode;
};

const AppShell = ({ children }: Props) => (
  <div className={styles.app}>
    <SideDrawer />
    <div className={styles.content}>
      <MobilePageShell>{children}</MobilePageShell>
    </div>
    <MobileTabBar />
  </div>
);

export default AppShell;
