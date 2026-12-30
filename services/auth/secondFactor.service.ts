import {
  browserSupportsWebAuthn,
  startAuthentication,
  startRegistration,
} from "@simplewebauthn/browser";
import type { PublicKeyCredentialCreationOptionsJSON } from "@simplewebauthn/browser";
import { authRequest } from "@/services/apiClient";
import type { AuthedRequest } from "@/services/finance/records";
import type {
  AuthenticatorApp,
  AuthenticatorPrompt,
  AuthResult,
  ChangeApproval,
  CheckPurpose,
  NewMethodResult,
  Passkey,
  PasskeyAnswer,
  PasskeyCreatePrompt,
  PasskeyPrompt,
  PasswordChangeProof,
  PasswordResetProof,
  SecondFactorMethod,
  SignInSecurity,
} from "@/types/AuthTypes";

const assertSupported = (): void => {
  if (!browserSupportsWebAuthn()) {
    // The name browsers use themselves for what they cannot do.
    throw new DOMException("This browser has no passkey support.", "NotSupportedError");
  }
};

/** Shows the browser's passkey prompt. Rejects when the person closes it. */
export const answerWithPasskey = async ({
  ticket,
  passkeyOptions,
}: PasskeyPrompt): Promise<PasskeyAnswer> => {
  assertSupported();
  return { ticket, response: await startAuthentication({ optionsJSON: passkeyOptions }) };
};

/**
 * The methods to offer, the best one first. A passkey is left out where it cannot be used, unless
 * it is all there is: then trying it says what is wrong.
 */
export const getUsableMethods = (
  methods: SecondFactorMethod[],
  hasPasskeyHere = true,
): SecondFactorMethod[] => {
  const canUsePasskey = hasPasskeyHere && browserSupportsWebAuthn();
  const usable = methods.filter((method) => method !== "passkey" || canUsePasskey);
  return usable.length ? usable : ["passkey"];
};

const DEVICE_NAMES: [RegExp, string][] = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS X/, "Mac"],
  [/CrOS/, "Chromebook"],
  [/Linux/, "Linux"],
];

/** Which device a passkey was made on, so that a list of them can be told apart. */
const getDeviceName = (): string =>
  DEVICE_NAMES.find(([pattern]) => pattern.test(navigator.userAgent))?.[1] ?? "Passkey";

const createPasskey = async ({
  ticket,
  passkeyOptions,
}: {
  ticket: string;
  passkeyOptions: PublicKeyCredentialCreationOptionsJSON;
}) => {
  assertSupported();
  return {
    ticket,
    response: await startRegistration({ optionsJSON: passkeyOptions }),
    name: getDeviceName(),
  };
};

const post = <TData>(path: string, body: unknown): Promise<TData> =>
  authRequest<TData>(path, { method: "POST", body });

/*
 * Signing in. These answer with a session but do not store it: the caller may first have recovery
 * codes to show, and storing it would take the person away from them.
 */

/** Asks for any passkey of this website. That alone signs in, without a username or a password. */
export const loginWithPasskey = async (): Promise<AuthResult> => {
  assertSupported();
  const prompt = await post<PasskeyPrompt>("/auth/login/passkey/options", {});
  return post("/auth/login/passkey", await answerWithPasskey(prompt));
};

export const loginWithAuthenticator = (
  ticket: string,
  authenticatorCode: string,
): Promise<AuthResult> => post("/auth/login/authenticator", { ticket, authenticatorCode });

export const loginWithRecoveryCode = (ticket: string, recoveryCode: string): Promise<AuthResult> =>
  post("/auth/login/recovery", { ticket, recoveryCode });

export const loginWithNewPasskey = async (prompt: PasskeyCreatePrompt): Promise<NewMethodResult> =>
  post("/auth/login/passkey/new", await createPasskey(prompt));

export const loginWithNewAuthenticator = (
  ticket: string,
  authenticatorCode: string,
): Promise<NewMethodResult> => post("/auth/login/authenticator/new", { ticket, authenticatorCode });

/* A forgotten password. */

/** Asks for any passkey of this website. Someone with codes needs no start. */
export const startPasswordReset = async (): Promise<PasskeyPrompt> => {
  assertSupported();
  return post("/auth/forgot-password", {});
};

export const finishPasswordReset = (
  newPassword: string,
  proof: PasswordResetProof,
): Promise<void> => post("/auth/reset-password", { newPassword, ...proof });

/* Signed in. */

export const getSignInSecurity = (request: AuthedRequest): Promise<SignInSecurity> =>
  request<SignInSecurity>("/auth/second-factor");

/** Shows the passkey prompt for one change. The answer goes with the request for that change. */
export const approveWithPasskey = async (
  request: AuthedRequest,
  purpose: CheckPurpose,
): Promise<{ passkey: PasskeyAnswer }> => {
  assertSupported();
  const prompt = await request<PasskeyPrompt>("/auth/second-factor/check", {
    method: "POST",
    body: { purpose },
  });
  return { passkey: await answerWithPasskey(prompt) };
};

export const changePassword = (
  request: AuthedRequest,
  newPassword: string,
  proof: PasswordChangeProof,
): Promise<void> =>
  request<void>("/auth/change-password", { method: "POST", body: { newPassword, ...proof } });

export const startAddingPasskey = (
  request: AuthedRequest,
  approval: ChangeApproval,
): Promise<PasskeyCreatePrompt> =>
  request<PasskeyCreatePrompt>("/auth/passkeys/options", { method: "POST", body: approval });

/** `recoveryCodes` comes with the account's first method only. */
export const addPasskey = async (
  request: AuthedRequest,
  prompt: PasskeyCreatePrompt,
): Promise<{ passkey: Passkey; recoveryCodes: string[] | null }> =>
  request("/auth/passkeys", { method: "POST", body: await createPasskey(prompt) });

export const removePasskey = (
  request: AuthedRequest,
  passkeyId: string,
  approval: ChangeApproval,
): Promise<void> =>
  request<void>(`/auth/passkeys/${encodeURIComponent(passkeyId)}`, {
    method: "DELETE",
    body: approval,
  });

export const startAuthenticatorSetup = (
  request: AuthedRequest,
  approval: ChangeApproval,
): Promise<AuthenticatorPrompt> =>
  request<AuthenticatorPrompt>("/auth/authenticator/options", { method: "POST", body: approval });

/** Also replaces the app the account has, which keeps working until this succeeds. */
export const saveAuthenticator = (
  request: AuthedRequest,
  ticket: string,
  authenticatorCode: string,
): Promise<{ authenticator: AuthenticatorApp; recoveryCodes: string[] | null }> =>
  request("/auth/authenticator", { method: "POST", body: { ticket, authenticatorCode } });

export const removeAuthenticator = (
  request: AuthedRequest,
  approval: ChangeApproval,
): Promise<void> => request<void>("/auth/authenticator", { method: "DELETE", body: approval });

export const renewRecoveryCodes = async (
  request: AuthedRequest,
  approval: ChangeApproval,
): Promise<string[]> =>
  (
    await request<{ recoveryCodes: string[] }>("/auth/recovery-codes", {
      method: "POST",
      body: approval,
    })
  ).recoveryCodes;
