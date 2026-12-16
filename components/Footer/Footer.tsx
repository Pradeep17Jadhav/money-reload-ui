import BrandMark from "@/components/BrandMark/BrandMark";
import FooterTable from "./FooterTable/FooterTable";
import { getFooterData } from "./helpers";

import styles from "./Footer.module.css";

const Footer = () => {
  const footerData = getFooterData();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.brandColumn}>
            <BrandMark />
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
