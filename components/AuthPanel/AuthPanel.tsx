import { useCallback, useId } from "react";
import Link from "next/link";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import BrandMark from "@/components/BrandMark/BrandMark";
import AuthBanner from "./AuthBanner";
import AuthSubmitButton from "./AuthSubmitButton";

import styles from "./AuthPanel.module.css";

type Props = {
  title: string;
  subtitle: string;
  /** Form-level message, or null. */
  banner: string | null;
  /** Called with the browser form event. Must be prevented by the caller. */
  onSubmit: () => void;
  /** True from the first submission onward, so submit is never re-enabled. */
  isSubmitting: boolean;
  isValid: boolean;
  submitLabel: string;
  switchPrompt: string;
  switchHref: string;
  switchLabel: string;
  children: React.ReactNode;
};

const BENEFITS = [
  "Loans, income, expenses and goals in one place",
  "Fixed and recurring deposits valued for today",
  "Card bills, subscriptions and dues you will not forget",
  "Free calculators, always available without an account",
];

/**
 * The shell both auth screens share: same geometry, same heading treatment, same
 * switch-link position. Only the fields inside it differ.
 */
const AuthPanel = ({
  title,
  subtitle,
  banner,
  onSubmit,
  isSubmitting,
  isValid,
  submitLabel,
  switchPrompt,
  switchHref,
  switchLabel,
  children,
}: Props) => {
  const panelId = useId();

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      // Native submit semantics are kept, so Enter works from any field.
      event.preventDefault();
      onSubmit();
    },
    [onSubmit],
  );

  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <aside className={styles.aside} aria-hidden="true">
          <p className={styles.asideEyebrow}>MoneyReload workspace</p>
          <p className={styles.asideTitle}>
            Your money, finally in one calm place.
          </p>
          <ul className={styles.asideList}>
            {BENEFITS.map((benefit) => (
              <li key={benefit}>
                <CheckCircleRoundedIcon fontSize="small" />
                {benefit}
              </li>
            ))}
          </ul>
        </aside>
        <div className={styles.panel} aria-labelledby={`${panelId}-title`}>
          <div className={styles.brand}>
            <BrandMark />
          </div>
          <header className={styles.header}>
            <h1 className={styles.title} id={`${panelId}-title`}>
              {title}
            </h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </header>

          <AuthBanner message={banner} />

          <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
            <div className={styles.fields}>{children}</div>

            <div className={styles.submit}>
              <AuthSubmitButton
                label={submitLabel}
                isSubmitting={isSubmitting}
                disabled={!isValid}
              />
            </div>
          </form>

          <p className={styles.switch}>
            {switchPrompt}{" "}
            <Link className={styles.switchLink} href={switchHref}>
              {switchLabel}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPanel;
