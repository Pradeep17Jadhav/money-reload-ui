"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import LockIcon from "uireload/icons/LockOutlined";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  Toast,
} from "@/components/Elements";
import AuthField from "@/components/AuthField/AuthField";
import AuthSubmitButton from "@/components/AuthPanel/AuthSubmitButton";
import MethodFields from "@/components/SecondFactor/MethodFields";
import { useMethod } from "@/components/SecondFactor/useMethod";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { getSecondFactorErrorMessage } from "@/helpers/secondFactorErrors";
import {
  answerWithPasskey,
  changePassword,
  getUsableMethods,
  isApiError,
  startSecondFactorCheck,
} from "@/services/auth";
import { AuthErrorCode } from "@/types/AuthTypes";
import type { SecondFactorMethod, VerifyPrompt } from "@/types/AuthTypes";
import { hasErrors, validateConfirmPassword, validatePassword } from "@/helpers/authValidation";

import styles from "./ChangePasswordDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
};

type FieldName = "currentPassword" | "newPassword" | "confirmPassword";
type FormValues = Record<FieldName, string>;

const EMPTY: FormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

/**
 * Password change behind the current password and a passkey or an authenticator code.
 *
 * The second step comes only once the server asks for it, which it does after checking the current
 * password: a typing mistake there never costs a fingerprint or a code.
 *
 * The current and new boxes have no reveal toggle — that is the shape you asked for. The confirm
 * box does, because it is the one a user checks rather than types from memory. Complexity rules
 * are the same `validatePassword` the registration screen uses, and the server reuses the same
 * Zod schema, so a password accepted here cannot be refused at the boundary.
 */
const ChangePasswordDialog = ({ open, onClose }: Props) => {
  const { authorisedRequest } = useAuth();
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [serverErrors, setServerErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  /** What the account can confirm the change with, once the server has asked for it. */
  const [methods, setMethods] = useState<SecondFactorMethod[] | null>(null);
  const proof = useMethod("passkey");
  const { choose, refuse } = proof;

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(EMPTY);
    setServerErrors({});
    setBanner(null);
    setMethods(null);
  }, [open]);

  const validation = useMemo(
    () => ({
      currentPassword: values.currentPassword.length ? undefined : "Enter your current password.",
      newPassword: validatePassword(values.newPassword),
      confirmPassword: validateConfirmPassword(values.confirmPassword, values.newPassword),
    }),
    [values],
  );
  const isValid = !hasErrors(validation);

  const setField = useCallback((field: FieldName, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setBanner(null);
    setServerErrors((current) => {
      if (!(field in current)) {
        return current;
      }
      const { [field]: _removed, ...rest } = current;
      return rest;
    });
  }, []);

  const finish = () => {
    onClose();
    setShowSuccess(true);
  };

  const { currentPassword, newPassword } = values;
  const passwords = { currentPassword, newPassword };

  const confirmWithPasskey = async (prompt: VerifyPrompt) =>
    changePassword(authorisedRequest, passwords, { passkey: await answerWithPasskey(prompt) });

  /** Sends the passwords. Resolves with false when the person still has to choose or type something. */
  const sendPasswords = async (): Promise<boolean> => {
    try {
      await changePassword(authorisedRequest, passwords);
      return true;
    } catch (error) {
      if (!isApiError(error) || error.code !== AuthErrorCode.SECOND_FACTOR_REQUIRED) {
        throw error;
      }
    }

    const prompt = await startSecondFactorCheck(authorisedRequest, "change_password");
    const usable = getUsableMethods(prompt.methods, prompt.passkeyOptions !== null);
    setMethods(usable);
    choose(usable[0]);
    if (usable[0] !== "passkey") {
      return false;
    }
    await confirmWithPasskey(prompt);
    return true;
  };

  const confirm = async (): Promise<boolean> => {
    if (proof.method === "passkey") {
      await confirmWithPasskey(await startSecondFactorCheck(authorisedRequest, "change_password"));
    } else {
      await changePassword(authorisedRequest, passwords, { authenticatorCode: proof.value });
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving || hasErrors(validation)) {
      return;
    }

    setIsSaving(true);
    setBanner(null);
    setServerErrors({});

    try {
      if (await (methods ? confirm() : sendPasswords())) {
        finish();
      }
    } catch (error) {
      if (refuse(error)) {
        return;
      }
      setBanner(getSecondFactorErrorMessage(error));
      const { fields } = getAuthErrorCopy(error);
      setServerErrors(fields as Partial<Record<FieldName, string>>);
      if (Object.keys(fields).length) {
        setMethods(null);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const getSubmitLabel = () =>
    methods && proof.method === "passkey" ? "use passkey" : "change password";

  return (
    <>
      <AppDialog open={open} onClose={isSaving ? undefined : onClose} size="xs" busy={isSaving}>
        <form onSubmit={(event) => void handleSubmit(event)} noValidate aria-busy={isSaving}>
          <DialogTitle>Change password</DialogTitle>
          <DialogContent>
            <DialogBanner message={banner} testId="change-password-banner" />

            <div className={styles.fields}>
              <DialogPreview
                icon={<LockIcon size="1.5rem" aria-hidden="true" />}
                title={methods ? "Confirm it is you" : "Choose a new password"}
                subtitle={
                  methods
                    ? "Your current password is right. One more step"
                    : "Your second step confirms the change"
                }
              />
              {methods ? (
                <MethodFields
                  id="change-password-proof"
                  state={proof}
                  methods={methods}
                  isBusy={isSaving}
                  onSwitch={() => setBanner(null)}
                />
              ) : (
                <>
                  <AuthField
                    id="current-password"
                    label="current password"
                    value={values.currentPassword}
                    onChange={(value) => setField("currentPassword", value)}
                    error={serverErrors.currentPassword ?? validation.currentPassword}
                    type="password"
                    autoComplete="current-password"
                  />
                  <AuthField
                    id="new-password"
                    label="new password"
                    value={values.newPassword}
                    onChange={(value) => setField("newPassword", value)}
                    error={serverErrors.newPassword ?? validation.newPassword}
                    type="password"
                    autoComplete="new-password"
                  />
                  <AuthField
                    id="confirm-password"
                    label="confirm new password"
                    value={values.confirmPassword}
                    onChange={(value) => setField("confirmPassword", value)}
                    error={serverErrors.confirmPassword ?? validation.confirmPassword}
                    type="password"
                    autoComplete="new-password"
                    withVisibilityToggle
                  />
                </>
              )}
            </div>
          </DialogContent>

          <DialogActions className={styles.actions}>
            <ActionButton
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              data-testid="change-password-cancel"
            >
              Cancel
            </ActionButton>
            <AuthSubmitButton
              label={getSubmitLabel()}
              isSubmitting={isSaving}
              disabled={methods ? !proof.isReady : !isValid}
            />
          </DialogActions>
        </form>
      </AppDialog>

      <Toast
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        data-testid="change-password-success"
      >
        Password updated.
      </Toast>
    </>
  );
};

export default ChangePasswordDialog;
