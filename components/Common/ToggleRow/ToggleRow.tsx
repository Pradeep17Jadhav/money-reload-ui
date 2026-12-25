"use client";

import { SettingRow } from "uireload";
import { Switch } from "@/components/Elements";

import styles from "./ToggleRow.module.css";

type Props = {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
};

/** A labelled on/off switch, for optional parts of a form such as a step-up. */
const ToggleRow = ({ label, description, checked, onChange }: Props) => (
  <SettingRow
    className={styles.row}
    description={description}
    divider={false}
    label={label}
    size="sm"
  >
    <Switch checked={checked} onChange={onChange} />
  </SettingRow>
);

export default ToggleRow;
