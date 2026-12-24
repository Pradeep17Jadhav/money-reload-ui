"use client";

import Link from "next/link";
import AddIcon from "uireload/icons/Add";
import type { ReactNode } from "react";

import styles from "./AddButton.module.css";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
};

const AddButton = ({ children, onClick, href, className }: Props) => {
  const cls = [styles.addButton, className].filter(Boolean).join(" ");
  const label =
    typeof children === "string" && children.length > 0
      ? children.charAt(0).toUpperCase() + children.slice(1)
      : children;
  const content = (
    <>
      <AddIcon size="1.25rem" />
      <span>{label}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  );
};

export default AddButton;
