"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FingerprintIcon from "uireload/icons/Fingerprint";
import DevicesIcon from "uireload/icons/DevicesOutlined";
import { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import AuthPanel from "@/components/AuthPanel/AuthPanel";
import { ActionButton, RadioGroup } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { getSecondFactorErrorMessage, isTicketSpent } from "@/helpers/secondFactorErrors";
import {
  getUsableMethods,
  loginWithAuthenticator,
  loginWithNewAuthenticator,
  loginWithNewPasskey,
  loginWithPasskey,
  loginWithRecoveryCode,
} from "@/services/auth";
import type {
  EnrolPrompt,
  NewMethodResult,
  SecondFactorMethod,
  SecondFactorStep,
  VerifyPrompt,
} from "@/types/AuthTypes";
import AuthenticatorSetup from "./AuthenticatorSetup";
import MethodFields from "./MethodFields";
import RecoveryCodes from "./RecoveryCodes";
import { useMethod } from "./useMethod";
import type { MethodState } from "./useMethod";

import styles from "./SecondFactor.module.css";

type StepProps<TStep> = {
  step: TStep;
  /** Leaves this step, with the reason when it was not the person's choice. */
  onRestart: (message: string | null) => void;
  /** What leaving is called: back to the password, or later. */
  leaveLabel: string;
};

type TaskOptions = {
  /** Whether the first request is already on its way. */
  startsBusy?: boolean;
  /** Whether the request has a ticket of its own, so that its failure leaves the step as it is. */
  hasOwnTicket?: boolean;
};

/** Runs one request of a step at a time, and puts its failure where it belongs. */
const useStepTask = (
  state: MethodState,
  onRestart: (message: string | null) => void,
  { startsBusy = false, hasOwnTicket = false }: TaskOptions = {},
) => {
  const { refuse } = state;
  const [banner, setBanner] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(startsBusy);

  const run = useCallback(
    (task: () => Promise<void>) => {
      task().then(
        () => setIsBusy(false),
        (error: unknown) => {
          if (!hasOwnTicket && isTicketSpent(error)) {
            onRestart(getSecondFactorErrorMessage(error));
            return;
          }
          if (!refuse(error)) {
            setBanner(getSecondFactorErrorMessage(error));
          }
          setIsBusy(false);
        },
      );
    },
    [hasOwnTicket, onRestart, refuse],
  );

  /** For a submitted form. A code that sends itself and Enter can arrive together. */
  const submit = (task: () => Promise<void>) => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    setBanner(null);
    run(task);
  };

  return { banner, isBusy, run, submit, clearBanner: () => setBanner(null) };
};

const VERIFY_COPY: Record<
  SecondFactorMethod,
  { title: string; subtitle: string; submitLabel: string }
> = {
  passkey: {
    title: "Use your passkey",
    subtitle:
      "Your password is right. Confirm it is you with your fingerprint, face or screen lock.",
    submitLabel: "use passkey",
  },
  authenticator: {
    title: "Enter your code",
    subtitle:
      "Your password is right. Open your authenticator app and enter the six digits it shows for MoneyReload.",
    submitLabel: "sign in",
  },
  recovery_code: {
    title: "Use a recovery code",
    subtitle:
      "Enter one of the codes you saved when you set up your passkey or authenticator app. Each works once.",
    submitLabel: "sign in",
  },
};

const VerifyPanel = ({ step, onRestart, leaveLabel }: StepProps<VerifyPrompt>) => {
  const { completeSignIn } = useAuth();
  const methods = getUsableMethods(step.methods);
  const state = useMethod(methods[0]);
  const method = state.method as SecondFactorMethod;
  const startsWithPasskey = methods[0] === "passkey";
  const { banner, isBusy, run, submit, clearBanner } = useStepTask(state, onRestart, {
    startsBusy: startsWithPasskey,
    hasOwnTicket: method === "passkey",
  });

  // The prompt opens by itself, once. A browser that wants a click first leaves the button.
  const hasPrompted = useRef(false);
  useEffect(() => {
    if (hasPrompted.current || !startsWithPasskey) {
      return;
    }
    hasPrompted.current = true;
    run(async () => completeSignIn(await loginWithPasskey()));
  }, [completeSignIn, run, startsWithPasskey]);

  const handleSubmit = () =>
    submit(async () => {
      if (method === "passkey") {
        completeSignIn(await loginWithPasskey());
      } else if (method === "authenticator") {
        completeSignIn(await loginWithAuthenticator(step.ticket, state.value));
      } else {
        completeSignIn(await loginWithRecoveryCode(step.ticket, state.value));
      }
    });

  return (
    <AuthPanel
      {...VERIFY_COPY[method]}
      banner={banner}
      onSubmit={handleSubmit}
      isSubmitting={isBusy}
      isValid={state.isReady}
    >
      <MethodFields
        id="second-factor"
        state={state}
        methods={methods}
        isBusy={isBusy}
        onSwitch={clearBanner}
      >
        <ActionButton size="sm" disabled={isBusy} onClick={() => onRestart(null)}>
          {leaveLabel}
        </ActionButton>
      </MethodFields>
    </AuthPanel>
  );
};

const ENROL_OPTIONS = [
  {
    value: "passkey",
    label: "Passkey",
    description: "Your fingerprint, face or screen lock. Signs you in without your password.",
    icon: <FingerprintIcon size="1.5rem" />,
  },
  {
    value: "authenticator",
    label: "Authenticator app",
    description: "A six-digit code from an app such as Google Authenticator, after your password.",
    icon: <DevicesIcon size="1.5rem" />,
  },
];

const EnrolPanel = ({ step, onRestart, leaveLabel }: StepProps<EnrolPrompt>) => {
  const { completeSignIn } = useAuth();
  const state = useMethod(browserSupportsWebAuthn() ? "passkey" : "authenticator");
  const isApp = state.method === "authenticator";
  const { banner, isBusy, submit, clearBanner } = useStepTask(state, onRestart);
  /** Signed in with a new method, and still reading the recovery codes. */
  const [created, setCreated] = useState<NewMethodResult | null>(null);

  if (created) {
    return (
      <AuthPanel
        title="Save your recovery codes"
        subtitle={isApp ? "Your authenticator app is ready." : "Your passkey is ready."}
        banner={null}
        onSubmit={() => completeSignIn(created)}
        isSubmitting={false}
        isValid
        submitLabel="I have saved them"
      >
        <RecoveryCodes codes={created.recoveryCodes} />
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="Protect your account"
      subtitle="A password alone does not sign you in. Choose what you want to use. You can add the other on your profile."
      banner={banner}
      onSubmit={() =>
        submit(async () =>
          setCreated(
            await (isApp
              ? loginWithNewAuthenticator(step.app.ticket, state.value)
              : loginWithNewPasskey(step.passkey)),
          ),
        )
      }
      isSubmitting={isBusy}
      isValid={state.isReady}
      submitLabel={isApp ? "confirm code" : "create passkey"}
    >
      <RadioGroup
        variant="card"
        label="Sign-in method"
        options={ENROL_OPTIONS}
        value={state.method}
        disabled={isBusy}
        onValueChange={(value) => {
          state.choose(value as SecondFactorMethod);
          clearBanner();
        }}
      />
      {isApp && (
        <AuthenticatorSetup
          setup={step.app.authenticator}
          expiresIn={step.app.expiresIn}
          onExpired={() => onRestart("The setup code has expired. Sign in again for a new one.")}
          state={state}
          isBusy={isBusy}
        />
      )}
      <div className={styles.others}>
        <ActionButton size="sm" disabled={isBusy} onClick={() => onRestart(null)}>
          {leaveLabel}
        </ActionButton>
      </div>
    </AuthPanel>
  );
};

type Props = {
  step: SecondFactorStep;
  onRestart: (message: string | null) => void;
  leaveLabel?: string;
};

/**
 * What is left of signing in or signing up after a right password: prove a method the account has,
 * or set up its first one.
 */
const SecondFactorStepPanel = ({ step, onRestart, leaveLabel = "Back" }: Props) =>
  step.secondFactorStep === "verify" ? (
    <VerifyPanel step={step} onRestart={onRestart} leaveLabel={leaveLabel} />
  ) : (
    <EnrolPanel step={step} onRestart={onRestart} leaveLabel={leaveLabel} />
  );

export default SecondFactorStepPanel;
