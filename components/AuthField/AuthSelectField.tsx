import classnames from "classnames";
import { SelectField } from "@/components/Elements";
import type { CountryOption } from "@/helpers/countries";

import styles from "./AuthField.module.css";

type Props = {
  id: string;
  label: string;
  value: string;
  options: CountryOption[];
  error?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
};

const AuthSelectField = ({
  id,
  label,
  value,
  options,
  error,
  onChange,
  onBlur,
}: Props) => (
  <div className={styles.field}>
    <SelectField
      id={id}
      label={label}
      fullWidth
      value={value}
      onValueChange={onChange}
      onBlur={onBlur}
      error={!!error}
      helperText={
        <span
          className={classnames(styles.message, {
            [styles.errorMessage]: !!error,
            [styles.hint]: !error,
          })}
        >
          {error ?? "\u00a0"}
        </span>
      }
      options={options.map((option) => ({
        value: option.code,
        label: option.name,
      }))}
    />
  </div>
);

export default AuthSelectField;