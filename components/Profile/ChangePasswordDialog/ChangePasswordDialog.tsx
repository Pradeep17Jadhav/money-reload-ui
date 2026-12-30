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
import { getPasswordChangeMethods } from "@/components/SecondFactor/approvalMethods";
import MethodFields from "@/components/SecondFactor/MethodFields";
import { useMethod } from "@/components/SecondFactor/useMethod";
import type { Method } from "@/components/SecondFactor/useMethod";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { getSecondFactorErrorMessage } from "@/helpers/secondFactorErrors";
import { approveWithPasskey, changePassword, getSignInSecurity } from "@/services/auth";
import { hasErrors, validateConfirmPassword, validatePassword } from "@/helpers/authValidation";

import styles from "./ChangePasswordDialog.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
};

type FieldName = "newPassword" | "confirmPassword";
type FormValues = Record<FieldName, string>;

const NO_METHOD =
  "You need a passkey for this address or an authenticator app to change your password. Add one first, under Sign-in security.";

const EMPTY: FormValues = {
  newPassword: "",
  confirmPassword: "",
};

/**
 * The new password first, then who is asking: a passkey, or the current password with a code from the
 * authenticator app.
 *
 * Only the confirm box has a reveal toggle, because it is the one a user checks rather than types
 * from memory. Complexity rules are the same `validatePassword` the registration screen uses, and
 * the server reuses the same Zod schema, so a password accepted here cannot be refused there.
 */
const ChangePasswordDialog = ({ open, onClose }: Props) => {
  const { authorisedRequest } = useAuth();
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [serverErrors, setServerErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  /** What the account can confirm the change with, once the new password is chosen. */
  const [methods, setMethods] = useState<Method[] | null>(null);
  const proof = useMethod("passkey", { withPassword: true });
  const { choose, refuse, setPassword } = proof;

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(EMPTY);
    setServerErrors({});
    setBanner(null);
    setMethods(null);
    setPassword("");
  }, [open, setPassword]);

  const validation = useMemo(
    () => ({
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

  const askForProof = async () => {
    const usable = getPasswordChangeMethods(await getSignInSecurity(authorisedRequest));
    if (!usable.length) {
      setBanner(NO_METHOD);
      return;
    }
    setMethods(usable);
    choose(usable[0]);
  };

  const confirm = async () => {
    await changePassword(
      authorisedRequest,
      values.newPassword,
      proof.method === "passkey"
        ? await approveWithPasskey(authorisedRequest, "change_password")
        : { currentPassword: proof.password, authenticatorCode: proof.value },
    );
    onClose();
    setShowSuccess(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving || !isValid || (methods && !proof.isReady)) {
      return;
    }

    setIsSaving(true);
    setBanner(null);
    setServerErrors({});

    try {
      await (methods ? confirm() : askForProof());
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

  const getSubmitLabel = () => {
    if (!methods) {
      return "continue";
    }
    return proof.method === "passkey" ? "use passkey" : "change password";
  };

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
                    ? "Other devices are signed out after this"
                    : "Next, you confirm that it is you"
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
