import type { ReactNode } from "react";

import CalculatorBreadcrumb from "./CalculatorBreadcrumb";
import styles from "./CalculatorPageHeader.module.css";

type Props = {
  title: string;
  subtitle?: ReactNode;
  /** A glyph shown in the tile beside the title. */
  icon?: ReactNode;
  /** Small highlights under the subtitle, e.g. "Prepayments" or "Step-up". */
  highlights?: string[];
};

/**
 * The shared hero at the top of every calculator page: a breadcrumb back to all tools,
 * the page's single `h1`, a one-line description and a few feature highlights.
 */
const CalculatorPageHeader = ({ title, subtitle, icon, highlights }: Props) => (
  <header className={styles.header}>
    <div className={styles.identity}>
      <CalculatorBreadcrumb title={title} />
      <div className={styles.titleRow}>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        <div className={styles.titles}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>
    </div>
    {!!highlights?.length && (
      <ul className={styles.highlights}>
        {highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
    )}
  </header>
);

export default CalculatorPageHeader;
