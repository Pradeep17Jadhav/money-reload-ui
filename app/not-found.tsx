import Link from "next/link";

import styles from "@/components/NotFound/NotFound.module.css";

export const metadata = { title: "Page not found | MoneyReload" };

const NotFound = () => (
  <main className={styles.page}>
    <p className="mr-eyebrow">Error 404</p>
    <h1 className={styles.title}>This page could not be found</h1>
    <p className={styles.lead}>
      The link may be old, or the page has moved. Try a calculator or head home.
    </p>
    <div className={styles.actions}>
      <Link className={styles.primary} href="/">
        Go home
      </Link>
      <Link className={styles.secondary} href="/calculators">
        Browse calculators
      </Link>
    </div>
  </main>
);

export default NotFound;
