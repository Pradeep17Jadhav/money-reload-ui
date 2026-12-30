"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Stepper } from "uireload";
import AuthField from "@/components/AuthField/AuthField";
import AuthPanel from "@/components/AuthPanel/AuthPanel";
import { ActionButton } from "@/components/Elements";
import MethodFields from "@/components/SecondFactor/MethodFields";
import { useMethod } from "@/components/SecondFactor/useMethod";
import { loginPathWith } from "@/constants/loginNotice";
import { PATHS } from "@/constants/path";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import {
  validateConfirmPassword,
  validateIdentifier,
  validatePassword,
} from "@/helpers/authValidation";
import { getSecondFactorErrorMessage } from "@/helpers/secondFactorErrors";
import { finishPasswordReset, isApiError, startPasswordReset } from "@/services/auth";
import type { SecondFactorMethod, VerifyPrompt } from "@/types/AuthTypes";

import styles from "./ForgotPasswordPanel.module.css";

const STEPS = [{ label: "Account" }, { label: "New password" }, { label: "Confirm" }];

const COPY = [
  {
    title: "Forgot your password?",
    subtitle: "Set a new one with your passkey or your authenticator app.",
    submitLabel: "continue",
  },
  {
    title: "Choose a new password",
    subtitle: "At least 8 characters, with a letter and a number.",
    submitLabel: "continue",
  },
  {
    title: "Confirm it is you",
    subtitle: "The new password replaces the old one, and every device is signed out.",
    submitLabel: "change password",
  },
];

/** The server lists these two for everyone, so that the page says nothing about the account. */
const METHODS: SecondFactorMethod[] = ["passkey", "authenticator"];

type Ticket = VerifyPrompt & { endsAt: number };

/**
 * A new password for someone who is signed out. One passkey or one authenticator code is enough.
 *
 * Every refusal reads the same, whether the account is unknown, has no such method or the code was
 * wrong. The ticket is fetched late, and again after each refusal, because a refusal may spend it.
 */
const ForgotPasswordPanel = () => {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  /** Fields that were left once show what is wrong with them. */
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState<string | undefined>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const proof = useMethod("passkey");

  const errors = {
    identifier: validateIdentifier(identifier),
    password: validatePassword(password),
    confirmation: validateConfirmPassword(confirmation, password),
  };
  const isValid = [
    !errors.identifier,
    !errors.password && !errors.confirmation,
    proof.isReady,
  ][step];

  const touch = (field: string) => () =>
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));

  const goTo = (next: number) => {
    setStep(next);
    setBanner(null);
    proof.choose(proof.method);
  };

  const fetchTicket = async (): Promise<Ticket> => {
    const prompt = await startPasswordReset(identifier);
    const fetched = { ...prompt, endsAt: Date.now() + prompt.expiresIn * 1000 };
    setTicket(fetched);
    return fetched;
  };

  const changePassword = async () => {
    const live = ticket && ticket.endsAt > Date.now() ? ticket : await fetchTicket();
    try {
      await finishPasswordReset(
        live,
        password,
        proof.method === "authenticator" ? proof.value : undefined,
      );
    } catch (error) {
      proof.choose(proof.method);
      if (isApiError(error)) {
        const { newPassword } = getAuthErrorCopy(error).fields;
        if (newPassword) {
          setServerError(newPassword);
          setStep(1);
          return;
        }
        // Ready before the next click: a passkey prompt has to follow it at once.
        await fetchTicket().catch(() => setTicket(null));
      }
      throw error;
    }
    router.push(loginPathWith("password_changed"));
  };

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
      if (step === 1) {
        await fetchTicket();
        goTo(2);
      } else {
        await changePassword();
      }
    } catch (error) {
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
            id="forgot-identifier"
            label="username or email"
            value={identifier}
            onChange={setIdentifier}
            onBlur={touch("identifier")}
            error={touched.identifier ? errors.identifier : undefined}
            autoComplete="username"
          />
          <Alert size="sm" tone="info">
            You need a passkey you made for this site, or an authenticator app you added to your
            account. Recovery codes do not replace a password.
          </Alert>
        </>
      )}
      {step === 1 && (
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
      {step === 2 && (
        <MethodFields
          id="forgot-code"
          state={proof}
          methods={METHODS}
          isBusy={isBusy}
          onSwitch={() => setBanner(null)}
        />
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
