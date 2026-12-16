"use client";

import React, { createContext, useContext } from "react";
import SideDrawer from "../SideDrawer/SideDrawer";
import MobileTabBar from "../MobileTabBar/MobileTabBar";
import MobilePageShell from "../MobilePageShell/MobilePageShell";

import styles from "./AppShell.module.css";

const AppShellContext = createContext(false);

type Props = {
  children: React.ReactNode;
};

const AppShell = ({ children }: Props) => {
  const inside = useContext(AppShellContext);
  if (inside) return <>{children}</>;

  return (
    <AppShellContext.Provider value={true}>
      <div className={styles.app} data-app-shell="">
        <SideDrawer />
        <div className={styles.content}>
          <MobilePageShell>{children}</MobilePageShell>
        </div>
        <MobileTabBar />
      </div>
    </AppShellContext.Provider>
  );
};

export default AppShell;
