"use client";

import { useId } from "react";
import Switch from "@mui/material/Switch";

import styles from "./ToggleRow.module.css";

type Props = {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
};

/** A labelled on/off switch, for optional parts of a form such as a step-up. */
const ToggleRow = ({ label, description, checked, onChange }: Props) => {
  const id = useId();

  return (
    <div className={styles.row}>
      <label htmlFor={id} className={styles.text}>
        <span className={styles.label}>{label}</span>
        {description && (
          <span className={styles.description}>{description}</span>
        )}
      </label>
      <Switch id={id} checked={checked} onChange={onChange} color="primary" />
    </div>
  );
};

export default ToggleRow;
