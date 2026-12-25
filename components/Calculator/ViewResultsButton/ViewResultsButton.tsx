"use client";

import { ActionButton } from "@/components/Elements";
import ArrowDownIcon from "uireload/icons/ArrowDown";

import styles from "./ViewResultsButton.module.css";

type Props = {
  onClick: () => void;
  disabled?: boolean;
  /** The answer so far, shown on the button while the results are out of sight. */
  headline?: string;
};

/**
 * On a phone the results sit below the form, so this jumps to them. Results are live
 * on every screen size; the button only saves the scroll. Hidden on wide screens, where
 * the results are already beside the inputs.
 */
const ViewResultsButton = ({
  onClick,
  disabled = false,
  headline,
}: Props) => (
  <ActionButton
    size="lg"
    variant="solid"
    endIcon={<ArrowDownIcon />}
    className={styles.button}
    onClick={onClick}
    disabled={disabled}
  >
    {headline && <span className={styles.headline}>{headline}</span>}
    View results
  </ActionButton>
);

export default ViewResultsButton;
