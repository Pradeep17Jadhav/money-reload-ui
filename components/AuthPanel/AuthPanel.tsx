import { useCallback, useId } from "react";
import Link from "next/link";
import { Alert } from "uireload";
import CheckCircleFilledIcon from "uireload/icons/CheckCircleFilled";
import BrandMark from "@/components/BrandMark/BrandMark";
import { PATHS } from "@/constants/path";
import AuthBanner from "./AuthBanner";
import AuthSubmitButton from "./AuthSubmitButton";

import styles from "./AuthPanel.module.css";

type Props = {
  title: string;
  subtitle: string;
  /** Form-level message, or null. */
  banner: string | null;
  /** Good news from the page before. A banner takes its place. */
  notice?: string | null;
  /** Called with the browser form event. Must be prevented by the caller. */
  onSubmit: () => void;
  /** True from the first submission onward, so submit is never re-enabled. */
  isSubmitting: boolean;
  isValid: boolean;
  submitLabel: string;
  /** Another way to do the same, under the submit button. */
  alternative?: React.ReactNode;
  /** The line that leads to the other auth screen, when there is one. */
  switchLink?: { prompt: string; href: string; label: string };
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
  notice = null,
  onSubmit,
  isSubmitting,
  isValid,
  submitLabel,
  alternative,
  switchLink,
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
                <CheckCircleFilledIcon size="1.25rem" />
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
          {notice && !banner && (
            <Alert className={styles.notice} tone="success">
              {notice}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
            <div className={styles.fields}>{children}</div>

            <div className={styles.submit}>
              <AuthSubmitButton
                label={submitLabel}
                isSubmitting={isSubmitting}
                disabled={!isValid}
              />
            </div>
            {alternative && <div className={styles.submit}>{alternative}</div>}
          </form>

          {switchLink && (
            <p className={styles.switch}>
              {switchLink.prompt}{" "}
              <Link className={styles.switchLink} href={switchLink.href}>
                {switchLink.label}
              </Link>
            </p>
          )}
          <p className={styles.legal}>
            <Link href={PATHS.PRIVACY_POLICY}>Privacy</Link>
            <Link href={PATHS.TERMS_AND_CONDITIONS}>Terms</Link>
            <Link href={PATHS.LEGAL}>Disclaimer</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPanel;
