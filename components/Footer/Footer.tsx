import Link from "next/link";
import BrandMark from "@/components/BrandMark/BrandMark";
import { NAVIGATION_PAGES } from "@/constants/path";
import FooterTable from "./FooterTable/FooterTable";
import { getFooterData } from "./helpers";

import styles from "./Footer.module.css";

type Props = {
  /**
   * `full` is the public site footer on the ink surface; `compact` is the single line
   * at the bottom of the signed-in app, where the sidebar already lists every page.
   */
  variant?: "full" | "compact";
};

const GENERAL_LINKS = NAVIGATION_PAGES.filter(
  (page) => page.group === "General",
);

const Footer = ({ variant = "full" }: Props) => {
  const year = new Date().getFullYear();

  if (variant === "compact") {
    return (
      <footer className={styles.compact}>
        <span>© {year} MoneyReload</span>
        <nav aria-label="Footer" className={styles.compactLinks}>
          {GENERAL_LINKS.map((page) => (
            <Link key={page.to} href={page.to}>
              {page.label}
            </Link>
          ))}
        </nav>
      </footer>
    );
  }

  const footerData = getFooterData();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.brandColumn}>
            <BrandMark tone="onDark" size="lg" />
            <p className={styles.tagline}>
              Free, private calculators and a simple workspace to plan loans,
              savings, investments and taxes.
            </p>
          </div>
          <FooterTable footerData={footerData} />
        </div>
        <div className={styles.bottom}>
          <span>© {year} MoneyReload. All rights reserved.</span>
          <span className={styles.madeWith}>
            Made for smarter money decisions.
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
