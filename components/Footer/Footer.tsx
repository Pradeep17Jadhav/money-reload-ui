"use client";

import Link from "next/link";
import { PageFooter } from "uireload";
import BrandMark from "@/components/BrandMark/BrandMark";
import { NAVIGATION_PAGES, PATHS } from "@/constants/path";
import { FOOTER_PROJECTS, PROJECTS } from "@/constants/projects";
import { getFooterData } from "./helpers";

import styles from "./Footer.module.css";

type Props = {
  /**
   * `full` is the site map on the ink surface, for the pages people browse from; `compact` is
   * a single line, for every public page with a job of its own. Signed-in pages get no footer.
   */
  variant?: "full" | "compact";
};

const GENERAL_LINKS = NAVIGATION_PAGES.filter(
  (page) => page.group === "General",
);

/** What still fits on one line of a phone. */
const ESSENTIAL_LINKS: string[] = [
  PATHS.ABOUT_US,
  PATHS.PRIVACY_POLICY,
  PATHS.TERMS_AND_CONDITIONS,
  PATHS.LEGAL,
];

const Footer = ({ variant = "full" }: Props) => {
  const year = new Date().getFullYear();

  if (variant === "compact") {
    return (
      <PageFooter
        bottomEnd={
          <nav aria-label="Footer" className={styles.compactLinks}>
            {GENERAL_LINKS.map((page) => (
              <Link
                key={page.to}
                href={page.to}
                className={
                  ESSENTIAL_LINKS.includes(page.to)
                    ? undefined
                    : styles.extraLink
                }
              >
                {page.label}
              </Link>
            ))}
          </nav>
        }
        bottomStart={`© ${year} MoneyReload`}
        className={styles.compact}
      />
    );
  }

  return (
    <PageFooter
      bottomEnd={
        <>
          <span>Made for smarter money decisions.</span>
          <span className={styles.builtWith}>
            Built with{" "}
            <a href={PROJECTS.uireload.url}>{PROJECTS.uireload.name}</a>
          </span>
        </>
      }
      bottomStart={`© ${year} MoneyReload. All rights reserved.`}
      brand={<BrandMark tone="onDark" size="lg" />}
      className={styles.footer}
      classNames={{
        about: styles.about,
        bottom: styles.bottom,
        description: styles.tagline,
        "group-title": styles.groupTitle,
        nav: styles.nav,
      }}
      description="Free, private calculators and a simple workspace to plan loans, savings, investments and taxes."
      groups={[
        ...getFooterData().map((column) => ({
          title: column.title,
          links: column.columnItems.map((item) => ({
            label: item.columnItemLabel,
            href: `/${item.href.replace(/^[./]+/, "")}`,
          })),
        })),
        {
          title: "More from Pradeep",
          links: FOOTER_PROJECTS.map((project) => ({
            id: project.id,
            label: project.name,
            href: project.url,
          })),
        },
      ]}
      label="Footer"
      linkComponent={Link}
    />
  );
};

export default Footer;
