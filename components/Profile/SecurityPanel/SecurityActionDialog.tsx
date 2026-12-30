"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import DevicesIcon from "uireload/icons/DevicesOutlined";
import FingerprintIcon from "uireload/icons/Fingerprint";
import KeyIcon from "uireload/icons/KeyOutlined";
import AuthSubmitButton from "@/components/AuthPanel/AuthSubmitButton";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@/components/Elements";
import AuthenticatorSetup from "@/components/SecondFactor/AuthenticatorSetup";
import MethodFields from "@/components/SecondFactor/MethodFields";
import RecoveryCodes from "@/components/SecondFactor/RecoveryCodes";
import { useMethod } from "@/components/SecondFactor/useMethod";
import type { Method } from "@/components/SecondFactor/useMethod";
import { useAuth } from "@/contexts/authContext";
import { getSecondFactorErrorMessage, isTicketSpent } from "@/helpers/secondFactorErrors";
import {
  addPasskey,
  approveWithPasskey,
  removeAuthenticator,
  removePasskey,
  renewRecoveryCodes,
  saveAuthenticator,
  startAddingPasskey,
  startAuthenticatorSetup,
} from "@/services/auth";
import type {
  AuthenticatorPrompt,
  ChangeApproval,
  CheckPurpose,
  Passkey,
  PasskeyCreatePrompt,
} from "@/types/AuthTypes";

import styles from "./SecurityPanel.module.css";

export type SecurityAction =
  | { kind: "addPasskey" }
  | { kind: "addApp" }
  | { kind: "replaceApp" }
  | { kind: "codes" }
  | { kind: "removePasskey"; passkey: Passkey }
  | { kind: "removeApp" };

type Props = {
  action: SecurityAction;
  /** What approves the change, the best one first. */
  methods: Method[];
  onClose: () => void;
  /** Called as soon as something changed, while the dialog may still show the recovery codes. */
  onChanged: () => void;
};

/** What the server hands out once a new method is approved, to set it up with. */
type Setup =
  | { kind: "passkey"; prompt: PasskeyCreatePrompt }
  | { kind: "app"; prompt: AuthenticatorPrompt };

const COPY: Record<
  SecurityAction["kind"],
  { title: string; what: string; purpose: CheckPurpose }
> = {
  addPasskey: {
    title: "Add a passkey",
    what: "First, confirm it is you",
    purpose: "add_method",
  },
  addApp: {
    title: "Set up an authenticator app",
    what: "First, confirm it is you",
    purpose: "add_method",
  },
  replaceApp: {
    title: "Replace the authenticator app",
    what: "The one you have works until the new one is ready",
    purpose: "add_method",
  },
  codes: {
    title: "New recovery codes",
    what: "The codes you have now stop working",
    purpose: "renew_recovery_codes",
  },
  removePasskey: {
    title: "Remove passkey",
    what: "It can no longer be used to sign in",
    purpose: "remove_method",
  },
  removeApp: {
    title: "Remove authenticator app",
    what: "Its codes can no longer be used to sign in",
    purpose: "remove_method",
  },
};

const iconOf = (kind: SecurityAction["kind"]) => {
  if (kind === "codes") {
    return KeyIcon;
  }
  return kind === "addPasskey" || kind === "removePasskey" ? FingerprintIcon : DevicesIcon;
};

/**
 * Every change to the ways of signing in: approve it, then carry it out. Mounted for one action and
 * unmounted after it, so nothing typed here outlives it.
 *
 * Creating a passkey has a button of its own, because a browser may refuse a second passkey prompt
 * that follows the first without a click.
 */
const SecurityActionDialog = ({ action, methods, onClose, onChanged }: Props) => {
  const { authorisedRequest } = useAuth();
  const approval = useMethod(methods[0], { withPassword: true });
  const { title, what, purpose } = COPY[action.kind];
  /** The first code of the app that is being set up. */
  const setupCode = useMethod("authenticator");
  const [banner, setBanner] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);

  const isReady =
    codes !== null ||
    (setup ? setup.kind === "passkey" || setupCode.isReady : approval.isReady);

  const carryOut = async (approved: ChangeApproval) => {
    switch (action.kind) {
      case "addPasskey":
        setSetup({
          kind: "passkey",
          prompt: await startAddingPasskey(authorisedRequest, approved),
        });
        return;
      case "addApp":
      case "replaceApp":
        setSetup({
          kind: "app",
          prompt: await startAuthenticatorSetup(authorisedRequest, approved),
        });
        return;
      case "codes":
        setCodes(await renewRecoveryCodes(authorisedRequest, approved));
        onChanged();
        return;
      case "removePasskey":
        await removePasskey(authorisedRequest, action.passkey.id, approved);
        break;
      case "removeApp":
        await removeAuthenticator(authorisedRequest, approved);
        break;
    }
    onChanged();
    onClose();
  };

  const approve = async (): Promise<ChangeApproval> => {
    switch (approval.method) {
      case "password":
        return { password: approval.value };
      case "authenticator":
        return { password: approval.password, authenticatorCode: approval.value };
      case "recovery_code":
        return { password: approval.password, recoveryCode: approval.value };
      case "passkey":
        return approveWithPasskey(authorisedRequest, purpose);
    }
  };

  const finishSetup = async ({ kind, prompt }: Setup) => {
    const { recoveryCodes } =
      kind === "passkey"
        ? await addPasskey(authorisedRequest, prompt)
        : await saveAuthenticator(authorisedRequest, prompt.ticket, setupCode.value);
    onChanged();
    if (recoveryCodes) {
      setCodes(recoveryCodes);
    } else {
      onClose();
    }
  };

  /** Back to the approval, for a new ticket. */
  const startAgain = (message: string | null) => {
    setSetup(null);
    approval.choose(approval.method);
    setupCode.choose("authenticator");
    setBanner(message);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A code that sends itself and Enter can arrive together.
    if (isBusy || !isReady) {
      return;
    }
    if (codes) {
      onClose();
      return;
    }

    setIsBusy(true);
    setBanner(null);
    try {
      if (setup) {
        await finishSetup(setup);
      } else {
        await carryOut(await approve());
      }
    } catch (error) {
      if (isTicketSpent(error)) {
        startAgain(getSecondFactorErrorMessage(error));
      } else if (!(setup ? setupCode : approval).refuse(error)) {
        setBanner(getSecondFactorErrorMessage(error));
      }
    } finally {
      setIsBusy(false);
    }
  };

  const Icon = iconOf(action.kind);
  // The codes are shown once, so only the button that says they are saved closes the dialog.
  const mayDismiss = !isBusy && !codes;

  const getSubmitLabel = () => {
    if (codes) {
      return "I have saved them";
    }
    if (setup) {
      return setup.kind === "passkey" ? "create passkey" : "confirm code";
    }
    return approval.method === "passkey" ? "use passkey" : "continue";
  };

  return (
    <AppDialog
      open
      onClose={mayDismiss ? onClose : undefined}
      size="xs"
      busy={isBusy}
      testId="security-dialog"
    >
      <form onSubmit={(event) => void handleSubmit(event)} noValidate aria-busy={isBusy}>
        <DialogTitle>{codes ? "Save your recovery codes" : title}</DialogTitle>
        <DialogContent>
          <DialogBanner message={banner} testId="security-banner" />
          {codes ? (
            <RecoveryCodes codes={codes} />
          ) : (
            <div className={styles.fields}>
              {setup?.kind === "app" ? (
                <AuthenticatorSetup
                  setup={setup.prompt.authenticator}
                  expiresIn={setup.prompt.expiresIn}
                  onExpired={() => startAgain("The setup code has expired. Confirm it is you again.")}
                  state={setupCode}
                  isBusy={isBusy}
                />
              ) : (
                <DialogPreview
                  icon={<Icon size="1.5rem" aria-hidden="true" />}
                  title={action.kind === "removePasskey" ? action.passkey.name : title}
                  subtitle={setup ? "Confirmed. Now create the new passkey" : what}
                />
              )}
              {!setup && (
                <MethodFields
                  id="security-approval"
                  state={approval}
                  methods={methods}
                  isBusy={isBusy}
                  onSwitch={() => setBanner(null)}
                />
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions className={styles.dialogActions}>
          {!codes && (
            <ActionButton variant="outline" onClick={onClose} disabled={isBusy}>
              Cancel
            </ActionButton>
          )}
          <AuthSubmitButton label={getSubmitLabel()} isSubmitting={isBusy} disabled={!isReady} />
        </DialogActions>
      </form>
    </AppDialog>
  );
};

export default SecurityActionDialog;
