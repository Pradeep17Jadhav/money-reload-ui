"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import ChevronDownIcon from "uireload/icons/ChevronDown";
import { ActionButton, Collapse } from "@/components/Elements";

import styles from "./DialogForm.module.css";

type Props = {
  /** What is inside, such as "Payee, notes, colour and alerts". */
  label: string;
  /** Something inside is wrong, so it cannot stay closed. */
  hasError?: boolean;
  children: ReactNode;
};

/** The part of a form that most people leave alone. Closed at first, and never required. */
const MoreOptions = ({ label, hasError = false, children }: Props) => {
  const [isChosenOpen, setIsChosenOpen] = useState(false);
  const isOpen = isChosenOpen || hasError;

  return (
    <div className={styles.more}>
      <ActionButton
        size="sm"
        className={styles.moreButton}
        endIcon={<ChevronDownIcon />}
        aria-expanded={isOpen}
        onClick={() => setIsChosenOpen(!isOpen)}
      >
        {label}
      </ActionButton>
      <Collapse in={isOpen}>
        <div className={styles.moreBody}>{children}</div>
      </Collapse>
    </div>
  );
};

export default MoreOptions;
