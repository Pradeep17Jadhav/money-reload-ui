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
 * The signed-in frame: a fixed ink sidebar, a sticky top bar with search, the page, a
 * compact footer, and the tab bar on phones. Content is fluid, so wide monitors use their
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
          <Footer variant="compact" />
        </div>
        <MobileTabBar />
      </div>
    </AppShellContext.Provider>
  );
};

export default AppShell;
