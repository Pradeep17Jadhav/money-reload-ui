import {
  browserSupportsWebAuthn,
  startAuthentication,
  startRegistration,
} from "@simplewebauthn/browser";
import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";
import { authRequest } from "@/services/apiClient";
import type { AuthedRequest } from "@/services/finance/records";
import type {
  AuthenticatorApp,
  AuthenticatorPrompt,
  AuthResult,
  ChangeApproval,
  NewMethodResult,
  Passkey,
  PasskeyAnswer,
  PasskeyCreatePrompt,
  SecondFactorMethod,
  SecondFactorProof,
  SignInSecurity,
  VerifyPrompt,
} from "@/types/AuthTypes";

const assertSupported = (): void => {
  if (!browserSupportsWebAuthn()) {
    // The name browsers use themselves for what they cannot do.
    throw new DOMException("This browser has no passkey support.", "NotSupportedError");
  }
};

/** Shows the browser's passkey prompt. Rejects when the person closes it. */
const showPasskeyPrompt = async (
  options: PublicKeyCredentialRequestOptionsJSON | null,
): Promise<AuthenticationResponseJSON> => {
  if (!options) {
    // Again the browser's own name: the account's passkeys were made on another address.
    throw new DOMException("No passkey works on this address.", "SecurityError");
  }
  assertSupported();
  return startAuthentication({ optionsJSON: options });
};

/**
 * The methods to offer, the best one first. A passkey is left out where it cannot be used, unless
 * it is all there is: then trying it says what is wrong.
 */
export const getUsableMethods = (
  methods: SecondFactorMethod[],
  hasPasskeyHere: boolean,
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

export const loginWithPasskey = async ({
  ticket,
  passkeyOptions,
}: Pick<VerifyPrompt, "ticket" | "passkeyOptions">): Promise<AuthResult> =>
  post("/auth/login/passkey", { ticket, response: await showPasskeyPrompt(passkeyOptions) });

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

/** Answers the same for every username and email, so it never tells whether an account exists. */
export const startPasswordReset = (identifier: string): Promise<VerifyPrompt> =>
  post("/auth/forgot-password", { identifier });

/** Sets the new password with a passkey, or with `authenticatorCode` when there is one. */
export const finishPasswordReset = async (
  { ticket, passkeyOptions }: VerifyPrompt,
  newPassword: string,
  authenticatorCode?: string,
): Promise<void> =>
  post("/auth/reset-password", {
    ticket,
    newPassword,
    ...(authenticatorCode === undefined
      ? { passkeyResponse: await showPasskeyPrompt(passkeyOptions) }
      : { authenticatorCode }),
  });

/* Signed in. */

export const getSignInSecurity = (request: AuthedRequest): Promise<SignInSecurity> =>
  request<SignInSecurity>("/auth/second-factor");

export const startSecondFactorCheck = (
  request: AuthedRequest,
  purpose: "change_password" | "manage",
): Promise<VerifyPrompt> =>
  request<VerifyPrompt>("/auth/second-factor/check", { method: "POST", body: { purpose } });

export const answerWithPasskey = async ({
  ticket,
  passkeyOptions,
}: VerifyPrompt): Promise<PasskeyAnswer> => ({
  ticket,
  response: await showPasskeyPrompt(passkeyOptions),
});

/** Without `proof` the server first checks the current password and then says what else it needs. */
export const changePassword = (
  request: AuthedRequest,
  passwords: { currentPassword: string; newPassword: string },
  proof?: SecondFactorProof,
): Promise<void> =>
  request<void>("/auth/change-password", { method: "POST", body: { ...passwords, ...proof } });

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
