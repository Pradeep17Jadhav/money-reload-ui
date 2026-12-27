import Link from "next/link";
import classnames from "classnames";
import Logo from "@/components/Logo/Logo";
import { PATHS } from "@/constants/path";

import styles from "./BrandMark.module.css";

type Props = {
  className?: string;
  /** Where it leads: the home page, or the dashboard for someone signed in. */
  href?: PATHS.HOME_PAGE | PATHS.OVERVIEW;
  /** Called after the home link is followed, e.g. to close a menu. */
  onClick?: () => void;
  size?: "md" | "lg";
  /** `onDark` turns the word mark white, for the ink sidebar and dark heroes. */
  tone?: "default" | "onDark";
  /** Shows the icon only (the collapsed sidebar). */
  iconOnly?: boolean;
};

/** The MoneyReload icon and word mark, linking home or to the dashboard. Used by the app bar, menus and footer. */
const BrandMark = ({
  className,
  href = PATHS.HOME_PAGE,
  onClick,
  size = "md",
  tone = "default",
  iconOnly = false,
}: Props) => (
  <Link
    className={classnames(
      styles.brand,
      styles[size],
      { [styles.onDark]: tone === "onDark" },
      className,
    )}
    href={href}
    onClick={onClick}
    aria-label={href === PATHS.OVERVIEW ? "MoneyReload dashboard" : "MoneyReload home"}
  >
    <Logo className={styles.logo} />
    {!iconOnly && (
      <span className={styles.text} aria-hidden="true">
        Money<span className={styles.highlighted}>Reload</span>
      </span>
    )}
  </Link>
);

export default BrandMark;
