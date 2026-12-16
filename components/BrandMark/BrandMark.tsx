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
  /** `onDark` turns the word mark white, for the ink sidebar and dark heroes. */
  tone?: "default" | "onDark";
  /** Shows the icon only (the collapsed sidebar). */
  iconOnly?: boolean;
};

/** The MoneyReload icon and word mark, linking home. Used by the app bar, menus and footer. */
const BrandMark = ({
  className,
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
    href={PATHS.HOME_PAGE}
    onClick={onClick}
    aria-label="MoneyReload home"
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
