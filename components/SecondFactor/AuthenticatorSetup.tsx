"use client";

import { useEffect, useState } from "react";
import { CopyButton, QRCode } from "uireload";
import { ActionButton, CodeField } from "@/components/Elements";
import type { AuthenticatorSetup as Setup } from "@/types/AuthTypes";
import type { MethodState } from "./useMethod";

import styles from "./SecondFactor.module.css";

type Props = {
  setup: Setup;
  /** How long the server keeps this key, in seconds. */
  expiresIn: number;
  /** Starts again for a new key, once this one has run out. */
  onExpired: () => void;
  state: MethodState;
  isBusy: boolean;
};

const inGroups = (secret: string): string => secret.replace(/(.{4})(?=.)/g, "$1 ");

/**
 * Puts the account into an authenticator app: scan the code, open the app on this phone, or type
 * the key. The code the app then shows proves that it worked.
 */
const AuthenticatorSetup = ({ setup, expiresIn, onExpired, state, isBusy }: Props) => {
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsExpired(true), expiresIn * 1000);
    return () => clearTimeout(timer);
  }, [expiresIn]);

  return (
    <div className={styles.setup}>
      <p className={styles.text}>
        Scan this with an authenticator app, such as Google Authenticator, Microsoft Authenticator or
        your password manager.
      </p>
      {/* No download button: the picture holds the key. */}
      <QRCode
        className={styles.qr}
        value={setup.uri}
        label="Setup code for your authenticator app"
        size={184}
        status={isExpired ? "expired" : "active"}
        onRefresh={onExpired}
      />
      {/* Not a link: analytics can record the address of a link that is pressed, and this one holds the key. */}
      <ActionButton
        className={styles.openApp}
        variant="outline"
        disabled={isExpired}
        onClick={() => window.location.assign(setup.uri)}
      >
        Open in authenticator app
      </ActionButton>
      <div className={styles.key}>
        <span className={styles.text}>Or type this key into the app:</span>
        <CopyButton display="field" fullWidth label="Copy key" value={setup.secret}>
          {inGroups(setup.secret)}
        </CopyButton>
      </div>
      <CodeField
        key={state.round}
        id="authenticator-setup-code"
        label="Code the app shows"
        value={state.value}
        onValueChange={state.setValue}
        error={!!state.error}
        helperText={state.error}
        readOnly={isBusy}
        disabled={isExpired}
        submitOnComplete
        autoFocus={state.error !== null}
      />
    </div>
  );
};

export default AuthenticatorSetup;
