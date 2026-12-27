"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  Toast,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import PersonIcon from "uireload/icons/PersonOutlined";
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

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";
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
  const [serverErrors, setServerErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(initialValues(user));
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
    [authorisedRequest, isSaving, onClose, onSaved, validation, values],
  );

  return (
    <>
      <AppDialog open={open} onClose={isSaving ? undefined : onClose} size="xs" busy={isSaving}>
        <form onSubmit={handleSubmit} noValidate aria-busy={isSaving}>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogContent>
            <DialogBanner message={banner} testId="edit-profile-banner" />

            <div className={styles.fields}>
              <DialogPreview
                icon={<PersonIcon size="1.5rem" aria-hidden="true" />}
                title={`${values.firstName} ${values.lastName}`.trim() || "Your profile"}
                subtitle={values.email}
              />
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
              <div className={formStyles.pair}>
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
              </div>

              <div className={formStyles.pair}>
                <SelectField
                  id="edit-country"
                  fullWidth
                  label="country"
                  value={values.country}
                  onValueChange={(value) => setField("country", value)}
                  error={!!visibleError("country")}
                  helperText={visibleError("country")}
                  reserveHelperSpace
                  options={COUNTRIES.map((country) => ({
                    value: country.code,
                    label: country.name,
                  }))}
                />

                <SelectField
                  id="edit-gender"
                  fullWidth
                  label="gender"
                  value={values.gender}
                  onValueChange={(value) => setField("gender", value)}
                  error={!!visibleError("gender")}
                  helperText={visibleError("gender")}
                  reserveHelperSpace
                  options={Object.values(Gender).map((gender) => ({
                    value: gender,
                    label: gender.charAt(0).toUpperCase() + gender.slice(1),
                  }))}
                />
              </div>
            </div>
          </DialogContent>

          <DialogActions className={styles.actions}>
            <ActionButton
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              data-testid="edit-profile-cancel"
            >
              Cancel
            </ActionButton>
            <AuthSubmitButton label="save profile" isSubmitting={isSaving} disabled={!isValid} />
          </DialogActions>
        </form>
      </AppDialog>

      <Toast
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        data-testid="edit-profile-success"
      >
        Profile updated.
      </Toast>
    </>
  );
};

export default EditProfileDialog;
