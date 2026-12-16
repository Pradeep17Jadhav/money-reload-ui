"use client";

import { usePathname } from "next/navigation";
import AppShell from "../AppShell/AppShell";
import AppBar from "@/components/AppBar/AppBar";
import Footer from "@/components/Footer/Footer";
import { useAuth } from "@/contexts/authContext";
import { showsAppFrame } from "@/constants/path";

/**
 * Picks the frame around every page.
 *
 * Signed in: the app frame (fixed sidebar with every workspace page and calculator, a top
 * bar with search and quick links) on every route except the sign-in screens, so the whole
 * workspace is one click away from anywhere. Signed out, or while the session is still
 * being verified: the public navbar and the full footer.
 */
export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { status } = useAuth();

  if (status === "authenticated" && showsAppFrame(pathname)) {
    return <AppShell>{children}</AppShell>;
  }

  return (
    <>
      <AppBar />
      <div id="content">{children}</div>
      <Footer />
    </>
  );
}
