"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Stepper } from "uireload";
import AuthField from "@/components/AuthField/AuthField";
import AuthPanel from "@/components/AuthPanel/AuthPanel";
import { ActionButton } from "@/components/Elements";
import MethodFields from "@/components/SecondFactor/MethodFields";
import { useMethod } from "@/components/SecondFactor/useMethod";
import type { Method } from "@/components/SecondFactor/useMethod";
import { loginPathWith } from "@/constants/loginNotice";
import { PATHS } from "@/constants/path";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import {
  validateConfirmPassword,
  validateIdentifier,
  validatePassword,
} from "@/helpers/authValidation";
import { getSecondFactorErrorMessage } from "@/helpers/secondFactorErrors";
import { answerWithPasskey, finishPasswordReset, startPasswordReset } from "@/services/auth";
import type { PasswordResetProof } from "@/types/AuthTypes";

import styles from "./ForgotPasswordPanel.module.css";

const STEPS = [{ label: "New password" }, { label: "Confirm" }];

const COPY = [
  {
    title: "Forgot your password?",
    subtitle: "Choose a new one: at least 8 characters, with a letter and a number.",
    submitLabel: "continue",
  },
  {
    title: "Confirm it is you",
    subtitle: "The new password replaces the old one, and every device is signed out.",
    submitLabel: "change password",
  },
];

const METHODS: Method[] = ["passkey", "authenticator"];

/**
 * A new password for someone who is signed out: with a passkey, or with an authenticator code and a
 * recovery code together.
 *
 * Every refusal of the codes reads the same, whether the account is unknown, has no such method or
 * a code was wrong.
 */
const ForgotPasswordPanel = () => {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  /** Fields that were left once show what is wrong with them. */
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState<string | undefined>();
  const [banner, setBanner] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const proof = useMethod("passkey");

  const needsCodes = proof.method === "authenticator";

  const errors = {
    password: validatePassword(password),
    confirmation: validateConfirmPassword(confirmation, password),
    identifier: validateIdentifier(identifier),
    recoveryCode: recoveryCode.trim() ? undefined : "Enter one of your recovery codes.",
  };
  const isValid =
    step === 0
      ? !errors.password && !errors.confirmation
      : proof.isReady && (!needsCodes || (!errors.identifier && !errors.recoveryCode));

  const touch = (field: string) => () =>
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));

  const goTo = (next: number) => {
    setStep(next);
    setBanner(null);
    proof.choose(proof.method);
  };

  const getProof = async (): Promise<PasswordResetProof> =>
    needsCodes
      ? { identifier, authenticatorCode: proof.value, recoveryCode }
      : { passkey: await answerWithPasskey(await startPasswordReset()) };

  const handleSubmit = async () => {
    if (isBusy || !isValid) {
      return;
    }
    if (step === 0) {
      goTo(1);
      return;
    }

    setIsBusy(true);
    setBanner(null);
    try {
      await finishPasswordReset(password, await getProof());
      router.push(loginPathWith("password_changed"));
    } catch (error) {
      const { newPassword } = getAuthErrorCopy(error).fields;
      if (newPassword) {
        setServerError(newPassword);
        goTo(0);
        return;
      }
      // The next code is a new one, so the boxes are emptied for it.
      proof.choose(proof.method);
      setBanner(getSecondFactorErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <AuthPanel
      {...COPY[step]}
      banner={banner}
      onSubmit={() => void handleSubmit()}
      isSubmitting={isBusy}
      isValid={isValid}
      switchLink={{ prompt: "Remembered it?", href: PATHS.LOGIN, label: "Sign in" }}
    >
      <Stepper
        className={styles.steps}
        active={step}
        label="Setting a new password"
        size="sm"
        steps={STEPS}
        variant="bar"
      />
      {step === 0 && (
        <>
          <AuthField
            id="forgot-password"
            label="new password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setServerError(undefined);
            }}
            onBlur={touch("password")}
            error={serverError ?? (touched.password ? errors.password : undefined)}
            type="password"
            autoComplete="new-password"
            autoFocus
            withVisibilityToggle
          />
          <AuthField
            id="forgot-confirmation"
            label="confirm new password"
            value={confirmation}
            onChange={setConfirmation}
            onBlur={touch("confirmation")}
            error={touched.confirmation ? errors.confirmation : undefined}
            type="password"
            autoComplete="new-password"
            withVisibilityToggle
          />
        </>
      )}
      {step === 1 && (
        <>
          <Alert size="sm" tone="info">
            Use a passkey you made for this site, or a code from your authenticator app together with
            one of your recovery codes.
          </Alert>
          {needsCodes && (
            <>
              <AuthField
                id="forgot-identifier"
                label="username or email"
                value={identifier}
                onChange={setIdentifier}
                onBlur={touch("identifier")}
                error={touched.identifier ? errors.identifier : undefined}
                autoComplete="username"
                autoFocus
              />
              <AuthField
                id="forgot-recovery-code"
                label="recovery code"
                value={recoveryCode}
                onChange={setRecoveryCode}
                onBlur={touch("recoveryCode")}
                error={touched.recoveryCode ? errors.recoveryCode : undefined}
                autoComplete="off"
                maxLength={64}
              />
            </>
          )}
          <MethodFields
            id="forgot-code"
            state={proof}
            methods={METHODS}
            isBusy={isBusy}
            autoFocus={false}
            onSwitch={() => setBanner(null)}
          />
        </>
      )}
      {step > 0 && (
        <ActionButton
          className={styles.back}
          size="sm"
          disabled={isBusy}
          onClick={() => goTo(step - 1)}
        >
          Back
        </ActionButton>
      )}
    </AuthPanel>
  );
};

export default ForgotPasswordPanel;
