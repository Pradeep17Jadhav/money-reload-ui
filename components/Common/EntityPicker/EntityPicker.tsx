"use client";

import React from "react";
import Link from "next/link";
import { SelectField } from "@/components/Elements";
import { PATHS } from "@/constants/path";

import styles from "./EntityPicker.module.css";

type Option = { value: string; label: string };

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  kind: "merchant" | "contact" | "bank";
};

const MANAGE_PATH: Record<Props["kind"], string> = {
  merchant: PATHS.MERCHANTS,
  contact: PATHS.CONTACTS,
  bank: PATHS.BANK_ACCOUNTS,
};

const EntityPicker = ({ label, value, onChange, options, kind }: Props) => (
  <div className={styles.root}>
    <SelectField
      label={label}
      fullWidth
      className={styles.select}
      value={value}
      onValueChange={(value) => onChange(value)}
      options={[{ value: "", label: "None" }, ...options]}
    />
    <div className={styles.links}>
      <Link href={MANAGE_PATH[kind]}>Manage {kind}s</Link>
    </div>
  </div>
);

export default EntityPicker;
export type { Option as EntityOption };
