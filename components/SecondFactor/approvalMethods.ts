import { getUsableMethods } from "@/services/auth";
import type { Passkey, SecondFactorMethod, SignInSecurity } from "@/types/AuthTypes";
import type { Method } from "./useMethod";

export const isHere = ({ site }: Passkey): boolean => site === window.location.hostname;

/** How many methods protect the account. At zero, the password alone approves the first one. */
export const countMethods = ({ passkeys, authenticator }: SignInSecurity): number =>
  passkeys.filter(({ isCounted }) => isCounted).length + (authenticator ? 1 : 0);

/** What approves a change to the methods, the best one first. The two codes need the password too. */
export const getApprovalMethods = (security: SignInSecurity): Method[] => {
  if (!countMethods(security)) {
    return ["password"];
  }
  const { passkeys, authenticator, recoveryCodesLeft } = security;
  const methods: SecondFactorMethod[] = [];
  if (passkeys.length) {
    methods.push("passkey");
  }
  if (authenticator) {
    methods.push("authenticator");
  }
  if (recoveryCodesLeft) {
    methods.push("recovery_code");
  }
  return getUsableMethods(methods, passkeys.some(isHere));
};

/** What approves a new password. A recovery code does not. */
export const getPasswordChangeMethods = (security: SignInSecurity): Method[] =>
  getApprovalMethods(security).filter(
    (method) => method === "passkey" || method === "authenticator",
  );
