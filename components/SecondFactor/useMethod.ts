import { useCallback, useState } from "react";
import { getSecondFactorErrorMessage } from "@/helpers/secondFactorErrors";
import { isApiError } from "@/services/apiClient";
import { AuthErrorCode } from "@/types/AuthTypes";
import type { SecondFactorMethod } from "@/types/AuthTypes";

/** A way to prove who you are. The password counts only for changes to the other methods. */
export type Method = SecondFactorMethod | "password";

const CODE_LENGTH = 6;

/** The refusal that is about what was typed, which belongs on the field and not above the form. */
const FIELD_ERROR: Partial<Record<Method, AuthErrorCode>> = {
  password: AuthErrorCode.INVALID_CREDENTIALS,
  authenticator: AuthErrorCode.AUTHENTICATOR_CODE_INVALID,
  recovery_code: AuthErrorCode.AUTHENTICATOR_CODE_INVALID,
};

const WRONG_PASSWORD = "That password is not right. Check it and try again.";

/**
 * The method someone is using, and what they have typed for it. `withPassword` asks for the password
 * next to a code, for what takes both.
 */
export const useMethod = (initial: Method, { withPassword = false } = {}) => {
  const [state, setState] = useState({
    method: initial,
    value: "",
    error: null as string | null,
    password: "",
    passwordError: null as string | null,
    /** The key of a code field: a new one starts at its first box, an emptied one stays at its last. */
    round: 0,
  });
  const { method, value, password } = state;
  const asksPassword =
    withPassword && (method === "authenticator" || method === "recovery_code");

  const choose = useCallback(
    (next: Method) =>
      setState((current) => ({
        ...current,
        method: next,
        value: "",
        error: null,
        passwordError: null,
        round: current.round + 1,
      })),
    [],
  );

  const setValue = useCallback(
    (next: string) => setState((current) => ({ ...current, value: next, error: null })),
    [],
  );

  const setPassword = useCallback(
    (next: string) =>
      setState((current) => ({ ...current, password: next, passwordError: null })),
    [],
  );

  /** Shows a refusal on the field. False when it is about something else. */
  const refuse = useCallback(
    (error: unknown): boolean => {
      if (!isApiError(error)) {
        return false;
      }
      if (asksPassword && error.code === AuthErrorCode.INVALID_CREDENTIALS) {
        setState((current) => ({ ...current, passwordError: WRONG_PASSWORD }));
        return true;
      }
      if (error.code !== FIELD_ERROR[method]) {
        return false;
      }
      const message = method === "password" ? WRONG_PASSWORD : getSecondFactorErrorMessage(error);
      // The next code is a new one, so the boxes are emptied for it.
      setState((current) => ({
        ...current,
        value: method === "authenticator" ? "" : current.value,
        error: message,
        round: current.round + 1,
      }));
      return true;
    },
    [asksPassword, method],
  );

  const isReady =
    method === "passkey" ||
    ((!asksPassword || password.length > 0) &&
      (method === "authenticator" ? value.length === CODE_LENGTH : value.trim().length > 0));

  return { ...state, asksPassword, isReady, choose, setValue, setPassword, refuse };
};

export type MethodState = ReturnType<typeof useMethod>;
