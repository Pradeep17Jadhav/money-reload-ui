"use client";

import React from "react";
import { FormControl, InputLabel, Select, MenuItem, Typography } from "@mui/material";
import Link from "next/link";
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
    <FormControl fullWidth size="small" className={styles.select}>
      <InputLabel>{label}</InputLabel>
      <Select value={value} label={label} onChange={(e) => onChange(String(e.target.value))}>
        <MenuItem value="">None</MenuItem>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
    <div className={styles.links}>
      <Link href={MANAGE_PATH[kind]}>Manage {kind}s</Link>
    </div>
  </div>
);

export default EntityPicker;
export type { Option as EntityOption };
