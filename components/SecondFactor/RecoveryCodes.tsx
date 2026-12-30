"use client";

import { CopyButton } from "uireload";

import styles from "./RecoveryCodes.module.css";

type Props = {
  codes: string[];
};

/** The codes that stand in for a passkey or an authenticator app. The server cannot show them a second time. */
const RecoveryCodes = ({ codes }: Props) => (
  <div className={styles.root}>
    <p className={styles.text}>
      Save these recovery codes somewhere safe, such as a password manager or on paper. If you lose
      your passkey or your authenticator app, one of them and your password sign you in. Each works
      once, and they are not shown again.
    </p>
    <ul className={styles.codes} data-testid="recovery-codes">
      {codes.map((code) => (
        <li key={code}>{code}</li>
      ))}
    </ul>
    <CopyButton display="button" label="Copy all codes" value={codes.join("\n")} variant="outline" />
  </div>
);

export default RecoveryCodes;
