import CircularProgress from "@mui/material/CircularProgress";

import styles from "./AuthPanel.module.css";

type Props = {
  label: string;
  isSubmitting: boolean;
  /** The form's own validity, separate from the in-flight state. */
  disabled?: boolean;
  /** Associates the button with a form rendered elsewhere in the dialog. */
  form?: string;
};

/**
 * The submit button shared by sign-in, registration and the profile dialogs.
 *
 * It disables itself while a request is in flight, so a second click cannot start a second
 * write, and shows the same spinner in the same place on every screen.
 */
const AuthSubmitButton = ({ label, isSubmitting, disabled = false, form }: Props) => (
  <button
    type="submit"
    form={form}
    className={styles.submitButton}
    disabled={disabled || isSubmitting}
    aria-busy={isSubmitting}
  >
    {isSubmitting ? (
      <>
        <CircularProgress className={styles.spinner} size={18} thickness={5} aria-label={label} />
        <span>{label}</span>
      </>
    ) : (
      <span>{label}</span>
    )}
  </button>
);

export default AuthSubmitButton;
