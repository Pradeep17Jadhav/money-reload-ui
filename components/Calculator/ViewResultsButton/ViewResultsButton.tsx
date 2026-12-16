"use client";

import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";

import styles from "./ViewResultsButton.module.css";

type Props = {
  onClick: () => void;
  disabled?: boolean;
};

/**
 * On a phone the results sit below the form, so this jumps to them. Results are live
 * on every screen size; the button only saves the scroll. Hidden on wide screens, where
 * the results are already beside the inputs.
 */
const ViewResultsButton = ({ onClick, disabled = false }: Props) => (
  <button
    type="button"
    className={styles.button}
    onClick={onClick}
    disabled={disabled}
  >
    View results
    <ArrowDownwardRoundedIcon fontSize="small" aria-hidden="true" />
  </button>
);

export default ViewResultsButton;
