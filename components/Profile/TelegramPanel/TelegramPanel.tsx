"use client";

import { useCallback, useState } from "react";
import { ActionButton } from "@/components/Elements";
import { useClipboard } from "uireload";
import { useAuth } from "@/contexts/authContext";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getAuthErrorBanner, getRateLimitMessage } from "@/helpers/apiErrors";
import type { TelegramLink, TelegramPairingCode } from "@/types/AuthTypes";
import styles from "./TelegramPanel.module.css";

/**
 * Website side of Telegram pairing. Every call goes through `authorisedRequest`
 * inside the auth context, so this component never sees a token.
 */
const TelegramPanel = () => {
  const { createTelegramPairing, getTelegramLinks, disconnectTelegramLink } =
    useAuth();
  const loadLinks = useCallback(
    async () => (await getTelegramLinks()).links,
    [getTelegramLinks],
  );
  const {
    data,
    error: linksError,
    refetch: refetchLinks,
  } = useCachedRequest<TelegramLink[]>("telegram.links", loadLinks);
  const links = data ?? [];
  const [pairing, setPairing] = useState<TelegramPairingCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setError] = useState<string | null>(null);
  const error = actionError ?? linksError;
  const { copy, copied, reset: resetCopied } = useClipboard({
    onError: () =>
      setError("Copy is unavailable here. Select and copy the link manually."),
  });

  const handleCreate = useCallback(async () => {
    setBusy(true);
    setError(null);
    resetCopied();
    try {
      const result = await createTelegramPairing();
      setPairing(result);
    } catch (createError) {
      setError(
        getRateLimitMessage(createError) ?? getAuthErrorBanner(createError),
      );
    } finally {
      setBusy(false);
    }
  }, [createTelegramPairing, resetCopied]);

  const handleDisconnect = useCallback(
    async (telegramUserId: string) => {
      setBusy(true);
      setError(null);
      try {
        await disconnectTelegramLink(telegramUserId);
        refetchLinks();
      } catch (disconnectError) {
        setError(
          getRateLimitMessage(disconnectError) ??
            getAuthErrorBanner(disconnectError),
        );
      } finally {
        setBusy(false);
      }
    },
    [disconnectTelegramLink, refetchLinks],
  );

  const handleCopy = () => {
    if (pairing) void copy(pairing.deepLink ?? pairing.token);
  };

  const activeLinks = links.filter((link) => link.revokedAt === null);
  const pastLinks = links.filter((link) => link.revokedAt !== null);
  const isConnected = activeLinks.length > 0;

  return (
    <section className={styles.panel} data-testid="telegram-panel">
      <h3 className={styles.title}>Telegram connection</h3>
      <p className={styles.subtitle}>
        {isConnected
          ? "Your MoneyReload account is already connected to Telegram. You can add another Telegram account or manage the ones below."
          : "Connect your MoneyReload account to Telegram to manage your finances from the bot. Each connection link works once and expires shortly after it is created."}
      </p>

      <div className={styles.actions}>
        <ActionButton
          size="sm"
          variant="outline"
          onClick={() => void handleCreate()}
          disabled={busy}
          data-testid="telegram-create"
        >
          {busy
            ? "Working…"
            : isConnected
              ? "Connect another Telegram account"
              : "Connect Telegram"}
        </ActionButton>
        {pairing ? (
          <ActionButton
            size="sm"
            variant="outline"
            onClick={() => setPairing(null)}
            data-testid="telegram-dismiss"
          >
            Dismiss link
          </ActionButton>
        ) : null}
      </div>

      {error ? (
        <p className={styles.error} role="alert" data-testid="telegram-error">
          {error}
        </p>
      ) : null}

      {pairing ? (
        <div className={styles.codeBox} data-testid="telegram-pairing">
          <span className={styles.codeLabel}>Open this link in Telegram</span>
          {pairing.deepLink ? (
            <a
              className={styles.codeValue}
              href={pairing.deepLink}
              target="_blank"
              rel="noreferrer"
            >
              {pairing.deepLink}
            </a>
          ) : (
            <span className={styles.codeValue}>{pairing.token}</span>
          )}
          <ActionButton
            size="sm"
            variant="outline"
            onClick={handleCopy}
            data-testid="telegram-copy"
          >
            {copied ? "Copied" : "Copy link"}
          </ActionButton>
          <span className={styles.subtitle}>
            Then confirm the connection inside Telegram. This link expires in{" "}
            {pairing.expiresIn} seconds and cannot be reused.
          </span>
        </div>
      ) : null}

      {activeLinks.length ? (
        <ul className={styles.linkList} data-testid="telegram-active-links">
          {activeLinks.map((link) => (
            <li className={styles.linkRow} key={link.telegramUserId}>
              <span className={styles.linkActive}>
                Telegram ID {link.telegramUserId}
                {link.telegramUsername ? ` · @${link.telegramUsername}` : ""}
              </span>
              <ActionButton
                size="sm"
                tone="danger"
                variant="outline"
                onClick={() => void handleDisconnect(link.telegramUserId)}
                disabled={busy}
                data-testid={`telegram-disconnect-${link.telegramUserId}`}
              >
                Disconnect
              </ActionButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.subtitle} data-testid="telegram-empty">
          No Telegram account is connected yet.
        </p>
      )}

      {pastLinks.length ? (
        <p className={styles.subtitle} data-testid="telegram-history">
          Previously disconnected:{" "}
          {pastLinks.map((link) => link.telegramUserId).join(", ")}
        </p>
      ) : null}
    </section>
  );
};

export default TelegramPanel;
