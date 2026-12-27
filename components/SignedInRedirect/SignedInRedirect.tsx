"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import AppLaunch from "@/components/SessionPending/AppLaunch";
import { PATHS } from "@/constants/path";
import { useAuth } from "@/contexts/authContext";
import { getStoredTokens } from "@/services/auth";

type Props = {
  children: React.ReactNode;
};

const subscribe = () => () => {};
const hasStoredLogin = () => getStoredTokens() !== null;
const hasStoredLoginOnServer = () => false;

/**
 * Sends someone with a session from the landing page to their dashboard. The page itself is
 * still what the server renders, so visitors and search engines get it without waiting.
 */
const SignedInRedirect = ({ children }: Props) => {
  const { status, isReconnecting } = useAuth();
  const router = useRouter();
  const isReturning = useSyncExternalStore(
    subscribe,
    hasStoredLogin,
    hasStoredLoginOnServer,
  );

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(PATHS.OVERVIEW);
    }
  }, [router, status]);

  const isRestoring =
    status === "initialising" && isReturning && !isReconnecting;

  if (status === "authenticated" || isRestoring) {
    return <AppLaunch label="Opening your dashboard" />;
  }

  return <>{children}</>;
};

export default SignedInRedirect;
