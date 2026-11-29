import React from "react";
import Link from "next/link";
import classnames from "classnames";

import styles from "./Button.module.css";

export type ButtonSize = "large" | "small" | "tiny";

type Props = {
  size: ButtonSize;
  children: React.ReactNode;
  className?: string;
  href?: string;
  target?: string;
  centered?: boolean;
  disabled?: boolean;
  active?: boolean;
  roundBorder?: boolean;
  onClick?: () => void;
};

/**
 * The one implementation behind LargeButton, SmallButton and TinyButton.
 *
 * The three exported wrappers keep their original props so no call site changes.
 * A link and an action share the same visual classes; only the rendered element
 * and the router link differ.
 */
const Button = ({
  size,
  children,
  className,
  href,
  target,
  centered = false,
  disabled = false,
  active = false,
  roundBorder = false,
  onClick,
}: Props) => {
  const wrapperClassName = classnames(className, {
    [styles.centered]: centered,
  });
  const visualClassName = classnames(styles.button, styles[size], {
    [styles.disabled]: disabled,
    [styles.active]: active,
    [styles.roundBorder]: roundBorder,
  });

  return (
    <div className={wrapperClassName}>
      {href ? (
        <Link
          href={href}
          onClick={onClick}
          target={target || "_self"}
          rel={target === "_blank" ? "noopener noreferrer" : undefined}
          aria-disabled={disabled || undefined}
          className={classnames(visualClassName, styles.link)}
        >
          {children}
        </Link>
      ) : (
        <button
          onClick={onClick}
          disabled={disabled}
          className={visualClassName}
        >
          {children}
        </button>
      )}
    </div>
  );
};

export default Button;
