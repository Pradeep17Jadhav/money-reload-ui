import type { ReactNode } from "react";
import Link from "next/link";
import { PATHS } from "@/constants/path";
import { CONTACT_EMAIL, LEGAL_LAST_UPDATED } from "./legalInfo";
import styles from "./LegalPage.module.css";

const LEGAL_PAGES = [
  { to: PATHS.PRIVACY_POLICY, label: "Privacy policy" },
  { to: PATHS.COOKIE_POLICY, label: "Cookies and browser storage" },
  { to: PATHS.TERMS_AND_CONDITIONS, label: "Terms of use" },
  { to: PATHS.LEGAL, label: "Legal and disclaimer" },
  { to: PATHS.COPYRIGHT, label: "Copyright and removal requests" },
];

export const ContactLink = () => (
  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
);

type LegalSectionProps = { title: string; children: ReactNode };

export const LegalSection = ({ title, children }: LegalSectionProps) => (
  <section className={styles.section}>
    <h2>{title}</h2>
    {children}
  </section>
);

type LegalPageProps = {
  /** The page's own route, so it is left out of the links at the bottom. */
  path: PATHS;
  title: string;
  intro: ReactNode;
  children: ReactNode;
};

/** The one layout of the privacy, cookie, terms, legal and copyright pages. */
export const LegalPage = ({ path, title, intro, children }: LegalPageProps) => (
  <article className={styles.container}>
    <h1>{title}</h1>
    <p className={styles.updated}>Last updated {LEGAL_LAST_UPDATED}</p>
    <p>{intro}</p>
    {children}
    <nav className={styles.related} aria-label="Legal pages">
      {LEGAL_PAGES.filter((page) => page.to !== path).map((page) => (
        <Link key={page.to} href={page.to}>
          {page.label}
        </Link>
      ))}
    </nav>
  </article>
);
