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
  recovery_code: AuthErrorCode.RECOVERY_CODE_INVALID,
};

/** The method someone is using, and what they have typed for it. */
export const useMethod = (initial: Method) => {
  const [state, setState] = useState({
    method: initial,
    value: "",
    error: null as string | null,
    /** The key of a code field: a new one starts at its first box, an emptied one stays at its last. */
    round: 0,
  });
  const { method, value } = state;

  const choose = useCallback(
    (next: Method) =>
      setState(({ round }) => ({
        method: next,
        value: "",
        error: null,
        round: round + 1,
      })),
    [],
  );

  const setValue = useCallback(
    (next: string) => setState((current) => ({ ...current, value: next, error: null })),
    [],
  );

  /** Shows a refusal on the field. False when it is about something else. */
  const refuse = useCallback(
    (error: unknown): boolean => {
      if (!isApiError(error) || error.code !== FIELD_ERROR[method]) {
        return false;
      }
      const message =
        method === "password"
          ? "That password is not right. Check it and try again."
          : getSecondFactorErrorMessage(error);
      // The next code is a new one, so the boxes are emptied for it.
      setState((current) => ({
        ...current,
        value: method === "authenticator" ? "" : current.value,
        error: message,
        round: current.round + 1,
      }));
      return true;
    },
    [method],
  );

  const isReady =
    method === "passkey" ||
    (method === "authenticator" ? value.length === CODE_LENGTH : value.trim().length > 0);

  return { ...state, isReady, choose, setValue, refuse };
};

export type MethodState = ReturnType<typeof useMethod>;
