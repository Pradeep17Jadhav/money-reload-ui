"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { PageHeader } from "uireload";

import styles from "./CalculatorPageHeader.module.css";

type Props = {
  title: string;
  subtitle?: ReactNode;
  /** A glyph shown in the tile beside the title. */
  icon?: ReactNode;
  /** Small highlights at the end of the band, e.g. "Prepayments" or "Step-up". */
  highlights?: string[];
};

/**
 * The shared hero at the top of every calculator page: a breadcrumb back to all tools,
 * the page's single `h1`, a one-line description and a few feature highlights.
 */
const CalculatorPageHeader = ({ title, subtitle, icon, highlights }: Props) => (
  <PageHeader
    actions={
      highlights?.length ? (
        <ul className={styles.highlights}>
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      ) : undefined
    }
    breadcrumbs={[
      { id: "calculators", label: "Calculators", href: "/calculators" },
      { id: "current", label: title },
    ]}
    className={styles.header}
    classNames={{
      description: styles.subtitle,
      heading: styles.heading,
      main: styles.main,
      media: styles.icon,
      title: styles.title,
    }}
    description={subtitle}
    linkComponent={Link}
    media={icon}
    title={title}
  />
);

export default CalculatorPageHeader;
