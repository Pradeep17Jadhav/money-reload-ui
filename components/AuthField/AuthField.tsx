import { useCallback } from "react";
import classnames from "classnames";

import { PasswordField, TextField } from "@/components/Elements";
import styles from "./AuthField.module.css";

type Props = {
  id: string;
  label: string;
  value: string;
  /** Rendered under the input, in the reserved message slot. */
  helperText?: string;
  error?: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  autoFocus?: boolean;
  inputMode?: "text" | "email" | "numeric";
  maxLength?: number;
  withVisibilityToggle?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
};

/**
 * A labelled text input with a reserved message slot.
 *
 * `helperText` and `error` are mutually exclusive; when there is no error the
 * slot still holds its height so the form does not jump.
 */
const AuthField = ({
  id,
  label,
  value,
  helperText,
  error,
  type = "text",
  autoComplete,
  autoFocus,
  inputMode,
  maxLength,
  withVisibilityToggle = false,
  onChange,
  onBlur,
}: Props) => {
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange(event.target.value);
    },
    [onChange]
  );

  const messageClassName = classnames(styles.message, {
    [styles.errorMessage]: !!error,
    [styles.hint]: !error,
  });

  const fieldProps = {
    id,
    className: styles.input,
    label,
    fullWidth: true,
    value,
    onChange: handleChange,
    onBlur,
    autoComplete,
    autoFocus,
    inputMode,
    error: !!error,
    // Always filled, so the slot reserves its height when there is no message to show.
    // `error` gives the input `aria-invalid` and points `aria-describedby` at this element.
    helperText: (
      <span
        className={messageClassName}
        data-empty-message={!(error || helperText) || undefined}
      >
        {error || helperText || "\u00a0"}
      </span>
    ),
    maxLength,
  };

  return (
    <div className={styles.field}>
      {withVisibilityToggle ? (
        <PasswordField {...fieldProps} />
      ) : (
        <TextField {...fieldProps} type={type} />
      )}
    </div>
  );
};

export default AuthField;
