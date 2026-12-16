"use client";

import { usePathname } from "next/navigation";
import AppShell from "../AppShell/AppShell";
import { useAuth } from "@/contexts/authContext";
import { isAppRoute } from "@/constants/path";

/**
 * Wraps a page in the workspace shell (side drawer + mobile tab bar) only when it
 * is one of the signed-in app routes and the session is verified. Public pages —
 * the landing page, calculators, blog, legal pages, sign-in — never get the shell.
 */
export default function AppShellGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { status } = useAuth();

  if (status !== "authenticated" || !isAppRoute(pathname)) {
    return <>{children}</>;
  }

  return <AppShell>{children}</AppShell>;
}
