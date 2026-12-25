"use client";

import React, { createContext, useContext } from "react";
import SideDrawer from "../SideDrawer/SideDrawer";
import AppTopbar from "../AppTopbar/AppTopbar";
import MobileTabBar from "../MobileTabBar/MobileTabBar";
import Footer from "@/components/Footer/Footer";

import styles from "./AppShell.module.css";

const AppShellContext = createContext(false);

type Props = {
  children: React.ReactNode;
};

/**
 * The signed-in frame: a fixed ink sidebar, a top bar with search, the page, and a compact
 * footer. Below the desktop width the tab bar replaces the sidebar and the footer; its "More"
 * sheet has the footer's links. Content is fluid, so wide monitors use their
 * width instead of a centred column.
 */
const AppShell = ({ children }: Props) => {
  const inside = useContext(AppShellContext);
  if (inside) return <>{children}</>;

  return (
    <AppShellContext.Provider value={true}>
      <div className={styles.app} data-app-shell="">
        <SideDrawer />
        <div className={styles.main}>
          <AppTopbar />
          <div className={styles.content} id="content">
            {children}
          </div>
          <div className={styles.footer}>
            <Footer variant="compact" />
          </div>
        </div>
        <MobileTabBar />
      </div>
    </AppShellContext.Provider>
  );
};

export default AppShell;
