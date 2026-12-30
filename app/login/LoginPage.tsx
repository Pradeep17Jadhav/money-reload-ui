"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import LoginPanel from "@/components/LoginPanel/LoginPanel";
import RequireAnonymous from "@/components/RequireAnonymous/RequireAnonymous";
import SessionPending from "@/components/SessionPending/SessionPending";
import { getLoginNotice } from "@/constants/loginNotice";

const Login = () => <LoginPanel notice={getLoginNotice(useSearchParams().get("notice"))} />;

const LoginPage = () => (
  <RequireAnonymous>
    <Suspense fallback={<SessionPending label="Opening the sign-in page" />}>
      <Login />
    </Suspense>
  </RequireAnonymous>
);

export default LoginPage;
