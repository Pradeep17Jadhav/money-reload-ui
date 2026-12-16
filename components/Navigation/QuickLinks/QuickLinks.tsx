"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { APP_NAV_PAGES, PATHS, isActivePath } from "@/constants/path";

import styles from "./QuickLinks.module.css";

/** The pages people open most, one click away in the top bar on wide screens. */
const QUICK_PATHS: string[] = [
  PATHS.EXPENSES,
  PATHS.INCOME,
  PATHS.TRANSACTIONS,
  PATHS.LOANS,
];

const QUICK_PAGES = QUICK_PATHS.map((to) =>
  APP_NAV_PAGES.find((page) => page.to === to),
).filter((page): page is NonNullable<typeof page> => Boolean(page));

const QuickLinks = ({ className }: { className?: string }) => {
  const pathname = usePathname();

  return (
    <nav aria-label="Quick links" className={classnames(styles.row, className)}>
      {QUICK_PAGES.map((page) => {
        const active = isActivePath(pathname, page.to);
        return (
          <Link
            key={page.to}
            href={page.to}
            aria-current={active ? "page" : undefined}
            className={classnames(styles.link, { [styles.active]: active })}
          >
            {page.label}
          </Link>
        );
      })}
      <Link href={PATHS.RECURRING_ITEMS_NEW} className={styles.add}>
        <AddRoundedIcon fontSize="small" aria-hidden="true" />
        New recurring
      </Link>
    </nav>
  );
};

export default QuickLinks;
