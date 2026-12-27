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
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy, getRateLimitMessage } from "@/helpers/apiErrors";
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
 * Password change behind the current password.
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

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(EMPTY);
    setServerErrors({});
    setBanner(null);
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

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (isSaving || hasErrors(validation)) {
        return;
      }

      setIsSaving(true);
      setBanner(null);
      setServerErrors({});

      try {
        await authorisedRequest<void>("/auth/change-password", {
          method: "POST",
          body: {
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
          },
        });

        onClose();
        setShowSuccess(true);
      } catch (error) {
        const copy = getAuthErrorCopy(error);
        setBanner(getRateLimitMessage(error) ?? copy.banner);
        setServerErrors(copy.fields as Partial<Record<FieldName, string>>);
      } finally {
        setIsSaving(false);
      }
    },
    [authorisedRequest, isSaving, onClose, validation, values],
  );

  return (
    <>
      <AppDialog open={open} onClose={isSaving ? undefined : onClose} size="xs" busy={isSaving}>
        <form onSubmit={handleSubmit} noValidate aria-busy={isSaving}>
          <DialogTitle>Change password</DialogTitle>
          <DialogContent>
            <DialogBanner message={banner} testId="change-password-banner" />

            <div className={styles.fields}>
              <DialogPreview
                icon={<LockIcon size="1.5rem" aria-hidden="true" />}
                title="Choose a new password"
                subtitle="You use it the next time you sign in"
              />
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
            <AuthSubmitButton label="change password" isSubmitting={isSaving} disabled={!isValid} />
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
