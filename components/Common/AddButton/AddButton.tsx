"use client";

import Link from "next/link";
import classnames from "classnames";
import AddIcon from "uireload/icons/Add";
import type { ReactNode } from "react";
import { ActionButton } from "@/components/Elements";

import styles from "./AddButton.module.css";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
};

/** The main "add" action of a page. On a phone it floats above the tab bar (`app/globals.css`). */
const AddButton = ({ children, onClick, href, className }: Props) => {
  const label =
    typeof children === "string" && children.length > 0
      ? children.charAt(0).toUpperCase() + children.slice(1)
      : children;
  const shared = {
    className: classnames(styles.addButton, className),
    "data-add-button": "",
    startIcon: <AddIcon />,
    variant: "solid" as const,
  };

  return href ? (
    <ActionButton {...shared} as={Link} href={href}>
      {label}
    </ActionButton>
  ) : (
    <ActionButton {...shared} onClick={onClick}>
      {label}
    </ActionButton>
  );
};

export default AddButton;
