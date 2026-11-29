import type {
  TelegramLinksResult,
  TelegramPairingCode,
} from "@/types/AuthTypes";

/**
 * The narrow slice of `authorisedRequest` these helpers need. Keeping it as a
 * parameter (instead of importing the React context) leaves the service layer
 * free of React and makes the functions trivially testable.
 */
export type TelegramRequest = <TData>(
  path: string,
  options?: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown },
) => Promise<TData>;

/** Issue a fresh one-time credential for the signed-in user. */
export const createTelegramPairingCode = async (
  request: TelegramRequest,
): Promise<TelegramPairingCode> =>
  request<TelegramPairingCode>("/auth/telegram/pair-code", {
    method: "POST",
    body: {},
  });

/** Load every Telegram identity linked to the signed-in user, active or revoked. */
export const listTelegramLinks = async (
  request: TelegramRequest,
): Promise<TelegramLinksResult> =>
  request<TelegramLinksResult>("/auth/telegram/links", { method: "GET" });

/** Revoke one link. The server answers 204 and the idempotency is deliberate. */
export const disconnectTelegram = async (
  request: TelegramRequest,
  telegramUserId: string,
): Promise<void> =>
  request<void>(`/auth/telegram/links/${encodeURIComponent(telegramUserId)}`, {
    method: "DELETE",
  });
