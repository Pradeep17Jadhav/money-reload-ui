"use client";

import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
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
  const content = (
    <>
      <AddIcon fontSize="small" />
      <span>{children}</span>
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
