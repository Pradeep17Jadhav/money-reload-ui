import Link from "next/link";

import styles from "./FooterTable.module.css";

type Props = {
  footerData: FooterData;
};
type FooterColumnItem = {
  columnItemLabel: string;
  href: string;
};
type FooterColumn = {
  title: string;
  columnItems: FooterColumnItem[];
};

type FooterData = FooterColumn[];

const FooterTable = ({ footerData }: Props) => (
  <nav className={styles.footerTable} aria-label="Footer">
    {footerData.map((column) => (
      <div key={column.title} className={styles.footerColumn}>
        <h2 className={styles.columnItemTitle}>{column.title}</h2>
        <ul className={styles.columnList}>
          {column.columnItems.map((columnItem) => {
            const href = `/${columnItem.href.replace(/^[./]+/, "")}`;
            return (
              <li key={href} className={styles.columnItem}>
                <Link href={href}>{columnItem.columnItemLabel}</Link>
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </nav>
);

export default FooterTable;
