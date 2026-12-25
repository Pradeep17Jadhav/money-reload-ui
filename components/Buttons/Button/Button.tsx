"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import classnames from "classnames";
import { ActionButton } from "@/components/Elements";

import styles from "./Button.module.css";

export type ButtonSize = "large" | "small" | "tiny";

const LOOKS = {
  large: { size: "lg", variant: "solid" },
  small: { size: "md", variant: "outline" },
  tiny: { size: "sm", variant: "outline" },
} as const;

type Props = {
  size: ButtonSize;
  children: ReactNode;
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
  const { size: buttonSize, variant } = LOOKS[size];
  const look = {
    className: classnames(styles[size], {
      [styles.square]: size !== "tiny" && !roundBorder,
    }),
    size: buttonSize,
    variant: active ? ("solid" as const) : variant,
  };

  return (
    <div className={wrapperClassName}>
      {href ? (
        <ActionButton
          {...look}
          as={Link}
          href={href}
          onClick={onClick}
          target={target || "_self"}
          rel={target === "_blank" ? "noopener noreferrer" : undefined}
          disabled={disabled}
        >
          {children}
        </ActionButton>
      ) : (
        <ActionButton
          {...look}
          onClick={onClick}
          disabled={disabled}
          aria-pressed={size === "tiny" ? active : undefined}
        >
          {children}
        </ActionButton>
      )}
    </div>
  );
};

export default Button;
