"use client";

import type { ReactNode } from "react";
import AuthField from "@/components/AuthField/AuthField";
import { ActionButton, CodeField } from "@/components/Elements";
import type { Method, MethodState } from "./useMethod";

import styles from "./SecondFactor.module.css";

type Props = {
  id: string;
  state: MethodState;
  /** What the person can choose from. The others get a button. */
  methods: Method[];
  isBusy: boolean;
  /** False when the form has a field of its own to fill in first. */
  autoFocus?: boolean;
  /** Called when another method is chosen, for a message above the form that no longer fits. */
  onSwitch?: () => void;
  /** More buttons after the ones that switch, such as "Back". */
  children?: ReactNode;
};

const SWITCH_LABEL: Record<Method, string> = {
  password: "Use your password",
  passkey: "Use a passkey",
  authenticator: "Use an authenticator code",
  recovery_code: "Use a recovery code",
};

/** The field of the chosen method, if it has one, and the way to the other methods. */
const MethodFields = ({
  id,
  state,
  methods,
  isBusy,
  autoFocus = true,
  onSwitch,
  children,
}: Props) => {
  const { method, value, error, round, asksPassword, setValue, choose } = state;
  const others = methods.filter((other) => other !== method);

  return (
    <>
      {asksPassword && (
        <AuthField
          id={`${id}-password`}
          label="current password"
          value={state.password}
          onChange={state.setPassword}
          error={state.passwordError ?? undefined}
          type="password"
          autoComplete="current-password"
          autoFocus={autoFocus}
        />
      )}
      {method === "authenticator" && (
        <CodeField
          key={round}
          id={id}
          label="Code from your authenticator app"
          value={value}
          onValueChange={setValue}
          error={!!error}
          helperText={error}
          readOnly={isBusy}
          submitOnComplete
          // A new round follows a wrong code, so the next one is what comes first.
          autoFocus={error !== null || (autoFocus && !asksPassword)}
        />
      )}
      {(method === "recovery_code" || method === "password") && (
        <AuthField
          key={method}
          id={id}
          label={method === "password" ? "current password" : "recovery code"}
          value={value}
          onChange={setValue}
          error={error ?? undefined}
          type={method === "password" ? "password" : "text"}
          autoComplete={method === "password" ? "current-password" : "off"}
          autoFocus={autoFocus && !asksPassword}
          maxLength={method === "recovery_code" ? 64 : undefined}
        />
      )}
      {(others.length > 0 || children) && (
        <div className={styles.others}>
          {others.map((other) => (
            <ActionButton
              key={other}
              size="sm"
              disabled={isBusy}
              onClick={() => {
                choose(other);
                onSwitch?.();
              }}
            >
              {SWITCH_LABEL[other]}
            </ActionButton>
          ))}
          {children}
        </div>
      )}
    </>
  );
};

export default MethodFields;
