"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Alert from "@mui/material/Alert";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Snackbar from "@mui/material/Snackbar";
import AuthField from "@/components/AuthField/AuthField";
import AuthSubmitButton from "@/components/AuthPanel/AuthSubmitButton";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy, getRateLimitMessage } from "@/helpers/apiErrors";
import {
  hasErrors,
  validateConfirmPassword,
  validatePassword,
} from "@/helpers/authValidation";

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
    [values]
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
    [authorisedRequest, isSaving, onClose, validation, values]
  );

  return (
    <>
      <AppDialog
        open={open}
        onClose={isSaving ? undefined : onClose}
        size="xs"
        busy={isSaving}
      >
        <form onSubmit={handleSubmit} noValidate aria-busy={isSaving}>
          <DialogTitle>Change password</DialogTitle>
          <DialogContent>
          <DialogBanner message={banner} testId="change-password-banner" />

          <div className={styles.fields}>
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
          <button
            type="button"
            className={styles.cancel}
            onClick={onClose}
            disabled={isSaving}
            data-testid="change-password-cancel"
          >
            Cancel
          </button>
          <AuthSubmitButton
            label="change password"
            isSubmitting={isSaving}
            disabled={!isValid}
          />
        </DialogActions>
        </form>
      </AppDialog>

      <Snackbar
        open={showSuccess}
        autoHideDuration={4000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" onClose={() => setShowSuccess(false)} data-testid="change-password-success">
          Password updated.
        </Alert>
      </Snackbar>
    </>
  );
};

export default ChangePasswordDialog;
