"use client";

import { useCallback, useState } from "react";
import { Alert, List, ListItem, ListItemIcon, ListItemText } from "uireload";
import DevicesIcon from "uireload/icons/DevicesOutlined";
import FingerprintIcon from "uireload/icons/Fingerprint";
import KeyIcon from "uireload/icons/KeyOutlined";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import { ActionButton, SectionHeader } from "@/components/Elements";
import {
  countMethods,
  getApprovalMethods,
  isHere,
} from "@/components/SecondFactor/approvalMethods";
import { formatTimestamp } from "@/helpers/dates";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getSignInSecurity } from "@/services/auth";
import type { Passkey, SignInSecurity } from "@/types/AuthTypes";
import SecurityActionDialog from "./SecurityActionDialog";
import type { SecurityAction } from "./SecurityActionDialog";

import styles from "./SecurityPanel.module.css";

/** Below this the panel suggests a new set of codes. */
const FEW_CODES = 3;

const describeUse = ({ createdAt, lastUsedAt }: Pick<Passkey, "createdAt" | "lastUsedAt">) => [
  `Added ${formatTimestamp(createdAt)}`,
  lastUsedAt ? `last used ${formatTimestamp(lastUsedAt)}` : "not used yet",
];

const describePasskey = (passkey: Passkey): string =>
  [
    ...describeUse(passkey),
    passkey.isBackedUp ? "synced" : "on one device only",
    ...(isHere(passkey) ? [] : [`works on ${passkey.site} only`]),
  ].join(" · ");

/** The ways this account signs in: passkeys, an app next to the password, and the codes that stand in. */
const SecurityPanel = () => {
  const { data, error, isLoading, refetch } = useCachedRequest<SignInSecurity>(
    "signInSecurity",
    getSignInSecurity,
  );
  const [action, setAction] = useState<SecurityAction | null>(null);
  const close = useCallback(() => setAction(null), []);

  const passkeys = data?.passkeys ?? [];
  const authenticator = data?.authenticator ?? null;
  const codesLeft = data?.recoveryCodesLeft ?? 0;
  const methodCount = data ? countMethods(data) : 0;
  const mayRemove = methodCount > 1;

  return (
    <section className={styles.panel} data-testid="security-panel">
      <SectionHeader size="sm" title="Sign-in security" />
      <p className={styles.text}>
        A passkey signs you in by itself, with your fingerprint, face or screen lock. With an
        authenticator app you enter your password and then the code it shows.
      </p>

      <DialogBanner message={error} />
      {data && methodCount === 0 && (
        <Alert size="sm" tone="warning">
          You have neither yet. Add one now, while you are signed in.
        </Alert>
      )}
      {methodCount === 1 && (
        <Alert size="sm" tone="info">
          Add a second one, so that losing this one does not lock you out.
        </Alert>
      )}

      {(passkeys.length > 0 || authenticator) && (
        <List className={styles.list} disablePadding>
          {passkeys.map((passkey) => (
            <ListItem key={passkey.id} className={styles.row} disablePadding divider>
              <ListItemIcon>
                <FingerprintIcon size="1.5rem" />
              </ListItemIcon>
              <ListItemText primary={passkey.name} secondary={describePasskey(passkey)} />
              {(mayRemove || !passkey.isCounted) && (
                <ActionButton
                  size="sm"
                  tone="danger"
                  aria-label={`Remove ${passkey.name}`}
                  onClick={() => setAction({ kind: "removePasskey", passkey })}
                >
                  Remove
                </ActionButton>
              )}
            </ListItem>
          ))}
          {authenticator && (
            <ListItem className={styles.row} disablePadding divider>
              <ListItemIcon>
                <DevicesIcon size="1.5rem" />
              </ListItemIcon>
              <ListItemText
                primary="Authenticator app"
                secondary={describeUse(authenticator).join(" · ")}
              />
              <span className={styles.actions}>
                <ActionButton
                  size="sm"
                  aria-label="Replace the authenticator app"
                  onClick={() => setAction({ kind: "replaceApp" })}
                >
                  Replace
                </ActionButton>
                {mayRemove && (
                  <ActionButton
                    size="sm"
                    tone="danger"
                    aria-label="Remove the authenticator app"
                    onClick={() => setAction({ kind: "removeApp" })}
                  >
                    Remove
                  </ActionButton>
                )}
              </span>
            </ListItem>
          )}
          <ListItem className={styles.row} disablePadding>
            <ListItemIcon>
              <KeyIcon size="1.5rem" />
            </ListItemIcon>
            <ListItemText
              primary="Recovery codes"
              secondary={
                <span className={codesLeft < FEW_CODES ? styles.few : undefined}>
                  {codesLeft} {codesLeft === 1 ? "code" : "codes"} left. Each works once,
                  together with your password.
                </span>
              }
            />
            <ActionButton
              size="sm"
              aria-label="New recovery codes"
              onClick={() => setAction({ kind: "codes" })}
            >
              New codes
            </ActionButton>
          </ListItem>
        </List>
      )}

      <div className={styles.buttons}>
        <ActionButton
          size="sm"
          variant="outline"
          disabled={isLoading || !data}
          onClick={() => setAction({ kind: "addPasskey" })}
        >
          Add a passkey
        </ActionButton>
        {!authenticator && (
          <ActionButton
            size="sm"
            variant="outline"
            disabled={isLoading || !data}
            onClick={() => setAction({ kind: "addApp" })}
          >
            Set up an authenticator app
          </ActionButton>
        )}
      </div>

      {action && data && (
        <SecurityActionDialog
          action={action}
          methods={getApprovalMethods(data)}
          onClose={close}
          onChanged={refetch}
        />
      )}
    </section>
  );
};

export default SecurityPanel;
