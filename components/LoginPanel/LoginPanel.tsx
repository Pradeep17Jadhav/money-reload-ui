"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import FingerprintIcon from "uireload/icons/Fingerprint";
import AuthPanel from "@/components/AuthPanel/AuthPanel";
import AuthField from "@/components/AuthField/AuthField";
import { ActionButton } from "@/components/Elements";
import SecondFactorStepPanel from "@/components/SecondFactor/SecondFactorStepPanel";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy, getRateLimitMessage } from "@/helpers/apiErrors";
import { getSecondFactorErrorMessage } from "@/helpers/secondFactorErrors";
import {
  LOGIN_INITIAL_VALUES,
  hasErrors,
  validateLoginForm,
} from "@/helpers/authValidation";
import type { LoginFormValues } from "@/helpers/authValidation";
import { PATHS } from "@/constants/path";
import { REGISTRATION_OPEN } from "@/constants/registration";
import { isSecondFactorStep, loginWithPasskey } from "@/services/auth";
import type { SecondFactorStep } from "@/types/AuthTypes";

import styles from "./LoginPanel.module.css";

type FieldName = keyof LoginFormValues;

type TouchedState = Partial<Record<FieldName, boolean>>;

type Props = {
  /** Why another page sent the person here, when it did. */
  notice?: string | null;
};

const LoginPanel = ({ notice = null }: Props) => {
  const { signIn, completeSignIn, sessionRestoreMessage } = useAuth();

  const [values, setValues] = useState<LoginFormValues>(LOGIN_INITIAL_VALUES);
  const [touched, setTouched] = useState<TouchedState>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAskingPasskey, setIsAskingPasskey] = useState(false);
  const [secondStep, setSecondStep] = useState<SecondFactorStep | null>(null);
  const [banner, setBanner] = useState<string | null>(sessionRestoreMessage);

  // The session can expire while this panel is already on screen (sign-out in another tab, a
  // refresh that fails). Read only at mount, that message never appeared.
  useEffect(() => {
    if (sessionRestoreMessage !== null) {
      setBanner(sessionRestoreMessage);
    }
  }, [sessionRestoreMessage]);
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string>>({});

  const errors = useMemo(() => validateLoginForm(values), [values]);
  const isValid = !hasErrors(errors);

  const setField = useCallback((field: FieldName, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setBanner(null);
    setServerFieldErrors((current) => {
      if (!(field in current)) {
        return current;
      }

      const { [field]: _removed, ...rest } = current;
      return rest;
    });
  }, []);

  const markTouched = useCallback((field: FieldName) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  /**
   * An error the server attached to a field wins over the local one, because the
   * local rules only mirror the server's and do not replace it.
   */
  const visibleError = useCallback(
    (field: FieldName): string | undefined =>
      serverFieldErrors[field] ?? ((touched[field] || hasSubmitted) ? errors[field] : undefined),
    [errors, hasSubmitted, serverFieldErrors, touched]
  );

  const handleSubmit = useCallback(async () => {
    setHasSubmitted(true);
    setBanner(null);

    // An invalid request never reaches the network.
    if (hasErrors(validateLoginForm(values))) {
      return;
    }

    setIsSubmitting(true);
    setServerFieldErrors({});

    try {
      // Sent exactly as typed. The server trims and matches case-insensitively;
      // lowercasing here would turn a transport problem into a normalisation one.
      const result = await signIn({ identifier: values.identifier, password: values.password });
      if (isSecondFactorStep(result)) {
        setSecondStep(result);
      }
      // Navigation is driven by the page watching the auth status, so a session
      // restored on load and one created here follow the same path.
    } catch (error) {
      const copy = getAuthErrorCopy(error);
      setBanner(getRateLimitMessage(error) ?? copy.banner);
      setServerFieldErrors(copy.fields);
    } finally {
      setIsSubmitting(false);
    }
  }, [signIn, values]);

  /** Needs nothing typed: the browser lists the passkeys the person has for this website. */
  const handlePasskey = async () => {
    setIsAskingPasskey(true);
    setBanner(null);
    try {
      completeSignIn(await loginWithPasskey());
    } catch (error) {
      setBanner(getSecondFactorErrorMessage(error));
    } finally {
      setIsAskingPasskey(false);
    }
  };

  const handleRestart = useCallback((message: string | null) => {
    setSecondStep(null);
    setBanner(message);
  }, []);

  if (secondStep) {
    return <SecondFactorStepPanel step={secondStep} onRestart={handleRestart} />;
  }

  return (
    <AuthPanel
      title="Sign in"
      subtitle="Track your loans, income, expenses and goals in one place."
      banner={banner}
      notice={notice}
      onSubmit={() => {
        void handleSubmit();
      }}
      isSubmitting={isSubmitting}
      isValid={isValid && !isAskingPasskey}
      submitLabel="sign in"
      alternative={
        <ActionButton
          variant="outline"
          fullWidth
          startIcon={<FingerprintIcon size="1.25rem" />}
          disabled={isSubmitting || isAskingPasskey}
          aria-busy={isAskingPasskey}
          onClick={() => void handlePasskey()}
        >
          Sign in with a passkey
        </ActionButton>
      }
      switchLink={
        REGISTRATION_OPEN
          ? {
              prompt: "New to MoneyReload?",
              href: PATHS.REGISTER,
              label: "Create an account",
            }
          : undefined
      }
    >
      <AuthField
        id="login-identifier"
        label="username or email"
        value={values.identifier}
        onChange={(value) => setField("identifier", value)}
        onBlur={() => markTouched("identifier")}
        error={visibleError("identifier")}
        autoComplete="username"
      />

      <AuthField
        id="login-password"
        label="password"
        value={values.password}
        onChange={(value) => setField("password", value)}
        onBlur={() => markTouched("password")}
        error={visibleError("password")}
        type="password"
        autoComplete="current-password"
        withVisibilityToggle
      />

      <Link className={styles.forgot} href={PATHS.FORGOT_PASSWORD}>
        Forgot password?
      </Link>
    </AuthPanel>
  );
};

export default LoginPanel;