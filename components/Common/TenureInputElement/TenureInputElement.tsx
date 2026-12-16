"use client";

import { ChangeEvent, useId } from "react";
import { Tenure } from "@/types/ConfigTypes";
import TextField from "@mui/material/TextField/TextField";
import InputAdornment from "@mui/material/InputAdornment/InputAdornment";
import SelectionButtonsSet from "../SelectionButtonsSet/SelectionButtonsSet";

import styles from "./TenureInputElement.module.css";

type Props = {
  tenure: Tenure;
  label: string;
  placeholderYears: string;
  placeholderMonths: string;
  yearsData: number[];
  monthsData: number[];
  showMonths?: boolean;
  /** Quick-pick chips for the years. On by default. */
  showSelectionButtons?: boolean;
  handleYearChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    newYear?: string,
  ) => void;
  handleMonthChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    newMonth?: string,
  ) => void;
  isActiveYearButton: (years: number) => boolean;
  isActiveMonthButton: (months: number) => boolean;
  selectYears: (years: number) => () => void;
  selectMonths: (months: number) => () => void;
};

/** A tenure as years (and optionally months), with quick picks for common terms. */
const TenureInputElement = ({
  tenure,
  label,
  placeholderYears,
  placeholderMonths,
  yearsData,
  showMonths,
  showSelectionButtons = true,
  handleYearChange,
  handleMonthChange,
  isActiveYearButton,
  selectYears,
}: Props) => {
  const id = useId();
  // A zero-year chip only makes sense when months can carry the tenure.
  const yearChips = showMonths
    ? yearsData
    : yearsData.filter((years) => years > 0);

  return (
    <div
      className={styles.inputContainer}
      role="group"
      aria-labelledby={`${id}-label`}
    >
      <div className={styles.inputWithLabel}>
        <label
          id={`${id}-label`}
          className={styles.label}
          htmlFor={`${id}-years`}
        >
          {label}
        </label>
        <div className={styles.tenureContainer}>
          <TextField
            id={`${id}-years`}
            className={styles.inputItem}
            placeholder={placeholderYears}
            variant="outlined"
            type="number"
            value={tenure.years || ""}
            onChange={handleYearChange}
            size="small"
            slotProps={{
              htmlInput: {
                min: 0,
                "aria-label": `${label} in years`,
                className: styles.inputText,
              },
              input: {
                endAdornment: (
                  <InputAdornment position="end">yrs</InputAdornment>
                ),
              },
            }}
          />
          {showMonths && (
            <TextField
              className={styles.inputItem}
              placeholder={placeholderMonths}
              variant="outlined"
              type="number"
              value={tenure.months || ""}
              onChange={handleMonthChange}
              size="small"
              slotProps={{
                htmlInput: {
                  min: 0,
                  max: 11,
                  "aria-label": `${label} in months`,
                  className: styles.inputText,
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">mos</InputAdornment>
                  ),
                },
              }}
            />
          )}
        </div>
      </div>
      {showSelectionButtons && (
        <SelectionButtonsSet
          buttonsData={yearChips.map((years) => ({
            label: `${years}Y`,
            value: years,
          }))}
          isActive={isActiveYearButton}
          onClick={selectYears}
        />
      )}
    </div>
  );
};

export default TenureInputElement;
