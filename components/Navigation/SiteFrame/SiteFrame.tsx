"use client";

import { usePathname } from "next/navigation";
import AppShell from "../AppShell/AppShell";
import AppBar from "@/components/AppBar/AppBar";
import Footer from "@/components/Footer/Footer";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { useAuth } from "@/contexts/authContext";
import { getFooterVariant, isAppRoute, showsAppFrame } from "@/constants/path";

/**
 * Picks the frame around every page.
 *
 * Signed in: the app frame (fixed sidebar with every workspace page and calculator, a top
 * bar with search and quick links) on every route except the sign-in screens, so the whole
 * workspace is one click away from anywhere. Signed out, or while the session is still
 * being verified: the public navbar and the footer that suits the page.
 *
 * A workspace page is not mounted until the session is known. The frame changes at that moment,
 * which mounts the page anew, so anything it had asked for before would be asked for twice.
 */
export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { status, user } = useAuth();

  if (status === "authenticated" && showsAppFrame(pathname)) {
    // Keyed by user: signing in as someone else in another tab must not leave this page's data up.
    return <AppShell key={user?.id}>{children}</AppShell>;
  }

  const footer = getFooterVariant(pathname);

  return (
    <>
      <AppBar />
      <div id="content">
        {isAppRoute(pathname) ? <RequireAuth>{children}</RequireAuth> : children}
      </div>
      {footer ? <Footer variant={footer} /> : null}
    </>
  );
}
