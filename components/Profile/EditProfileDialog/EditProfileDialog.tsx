"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Alert from "@mui/material/Alert";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Snackbar from "@mui/material/Snackbar";
import TextField from "@mui/material/TextField";
import AuthField from "@/components/AuthField/AuthField";
import AuthSubmitButton from "@/components/AuthPanel/AuthSubmitButton";
import { useAuth } from "@/contexts/authContext";
import { COUNTRIES } from "@/helpers/countries";
import { getAuthErrorCopy, getRateLimitMessage } from "@/helpers/apiErrors";
import {
  hasErrors,
  validateCountry,
  validateEmail,
  validateGender,
  validateName,
  validateUsername,
} from "@/helpers/authValidation";
import { Gender } from "@/types/AuthTypes";
import type { AuthUser } from "@/types/AuthTypes";

import styles from "./EditProfileDialog.module.css";

type Props = {
  open: boolean;
  user: AuthUser | null;
  onClose: () => void;
  /** Re-reads `/auth/me` so the identity shown in the page updates. */
  onSaved: () => Promise<void>;
};

type FieldName = "username" | "email" | "firstName" | "lastName" | "country" | "gender";

type FormValues = Record<FieldName, string>;

const EMPTY: FormValues = {
  username: "",
  email: "",
  firstName: "",
  lastName: "",
  country: "",
  gender: "",
};

const initialValues = (user: AuthUser | null): FormValues =>
  user
    ? {
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        country: user.country,
        gender: user.gender,
      }
    : EMPTY;

/**
 * Edits every field the account owns except the password.
 *
 * The text inputs are the same `AuthField` the registration screen uses, and the rules below are
 * the same validation helpers — a value accepted here is one the API will accept too.
 */
const EditProfileDialog = ({ open, user, onClose, onSaved }: Props) => {
  const { authorisedRequest } = useAuth();
  const [values, setValues] = useState<FormValues>(() => initialValues(user));
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [serverErrors, setServerErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(initialValues(user));
    setErrors({});
    setServerErrors({});
    setBanner(null);
  }, [open, user]);

  const validation = useMemo(
    () => ({
      username: validateUsername(values.username),
      email: validateEmail(values.email),
      firstName: validateName(values.firstName, "first name"),
      lastName: validateName(values.lastName, "last name"),
      country: validateCountry(values.country),
      gender: validateGender(values.gender as Gender | ""),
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

  const visibleError = (field: FieldName): string | undefined =>
    serverErrors[field] ?? validation[field];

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
        await authorisedRequest<{ user: AuthUser }>("/auth/me", {
          method: "PATCH",
          body: {
            username: values.username.trim(),
            email: values.email.trim(),
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            country: values.country.trim().toUpperCase(),
            gender: values.gender,
          },
        });

        await onSaved();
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
    [authorisedRequest, isSaving, onClose, onSaved, validation, values]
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
          <DialogTitle>Edit profile</DialogTitle>
          <DialogContent>
          <DialogBanner message={banner} testId="edit-profile-banner" />

          <div className={styles.fields}>
              <AuthField
                id="edit-username"
                label="username"
                value={values.username}
                onChange={(value) => setField("username", value)}
                error={visibleError("username")}
                autoComplete="username"
                maxLength={30}
              />
              <AuthField
                id="edit-email"
                label="email"
                value={values.email}
                onChange={(value) => setField("email", value)}
                error={visibleError("email")}
                type="email"
                autoComplete="email"
              />
              <AuthField
                id="edit-first-name"
                label="first name"
                value={values.firstName}
                onChange={(value) => setField("firstName", value)}
                error={visibleError("firstName")}
                autoComplete="given-name"
              />
              <AuthField
                id="edit-last-name"
                label="last name"
                value={values.lastName}
                onChange={(value) => setField("lastName", value)}
                error={visibleError("lastName")}
                autoComplete="family-name"
              />

              <TextField
                id="edit-country"
                select
                size="small"
                fullWidth
                label="country"
                value={values.country}
                onChange={(event) => setField("country", event.target.value)}
                error={!!visibleError("country")}
                helperText={visibleError("country") ?? " "}
              >
                {COUNTRIES.map((country) => (
                  <MenuItem key={country.code} value={country.code}>
                    {country.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id="edit-gender"
                select
                size="small"
                fullWidth
                label="gender"
                value={values.gender}
                onChange={(event) => setField("gender", event.target.value)}
                error={!!visibleError("gender")}
                helperText={visibleError("gender") ?? " "}
              >
                {Object.values(Gender).map((gender) => (
                  <MenuItem key={gender} value={gender}>
                    {gender.charAt(0).toUpperCase() + gender.slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            </div>
        </DialogContent>

        <DialogActions className={styles.actions}>
          <button
            type="button"
            className={styles.cancel}
            onClick={onClose}
            disabled={isSaving}
            data-testid="edit-profile-cancel"
          >
            Cancel
          </button>
          <AuthSubmitButton
            label="save profile"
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
        <Alert severity="success" onClose={() => setShowSuccess(false)} data-testid="edit-profile-success">
          Profile updated.
        </Alert>
      </Snackbar>
    </>
  );
};

export default EditProfileDialog;
