"use client";

import { usePathname } from "next/navigation";
import AppShell from "../AppShell/AppShell";

const TOOL_ROUTE_PREFIXES = [
  "/calculators",
  "/sip-calculator",
  "/lumpsum-calculator",
  "/fd-calculator",
  "/rd-calculator",
  "/loan-emi-calculator",
  "/mortgage-calculator",
  "/personal-loan-calculator",
  "/income-tax-calculator",
];

const isToolRoute = (pathname: string) =>
  TOOL_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

export default function AppShellGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isToolRoute(pathname)) return <>{children}</>;
  return <AppShell>{children}</AppShell>;
}
