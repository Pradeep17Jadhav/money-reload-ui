import Link from "next/link";
import classnames from "classnames";
import Logo from "@/components/Logo/Logo";
import { PATHS } from "@/constants/path";

import styles from "./BrandMark.module.css";

type Props = {
  className?: string;
  /** Called after the home link is followed, e.g. to close a menu. */
  onClick?: () => void;
  size?: "md" | "lg";
};

/** The MoneyReload icon and word mark, linking home. Used by the app bar, menus and footer. */
const BrandMark = ({ className, onClick, size = "md" }: Props) => (
  <Link
    className={classnames(styles.brand, styles[size], className)}
    href={PATHS.HOME_PAGE}
    onClick={onClick}
    aria-label="MoneyReload home"
  >
    <Logo className={styles.logo} />
    <span className={styles.text} aria-hidden="true">
      Money<span className={styles.highlighted}>Reload</span>
    </span>
  </Link>
);

export default BrandMark;
