"use client";

import { ChangeEvent, useCallback, useId, useMemo } from "react";
import classnames from "classnames";
import { amountInWords } from "@/helpers/words";
import InputAdornment from "@mui/material/InputAdornment/InputAdornment";
import TextField from "@mui/material/TextField/TextField";
import Slider from "@mui/material/Slider";
import SelectionButtonsSet, {
  ButtonObject,
} from "../SelectionButtonsSet/SelectionButtonsSet";
import { isNumber } from "@/helpers/numbers";
import { useCurrency } from "../../../contexts/currency";

import styles from "./InputElement.module.css";

type Props = {
  value: number | string;
  label: string;
  placeholder: string;
  min: number;
  max: number;
  buttonsData?: (number | ButtonObject)[];
  handleChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    newValue?: string,
  ) => void;
  isPrice?: boolean;
  isROI?: boolean;
  /** Quick-pick chips under the slider. On by default whenever chip values are given. */
  showSelectionButtons?: boolean;
  isActiveShortcutButton?: (selectedValue: number) => boolean;
  selectShortcutButton?: (selectedValue: number) => () => void;
  step: number;
  getScale?: (newValue: number) => number;
  getInverseScale?: (newValue: number) => number;
  /** A short helper line, shown in place of the amount in words. */
  hint?: string;
  /** Hides the slider for inputs whose range a slider cannot usefully cover. */
  hideSlider?: boolean;
};

/**
 * One numeric calculator input: a labelled field, a slider over the same value and
 * optional quick-pick chips. Every calculator in the app builds its form from these.
 */
const InputElement = ({
  value,
  label,
  placeholder,
  buttonsData,
  min,
  max,
  isPrice,
  isROI,
  step,
  showSelectionButtons,
  handleChange,
  isActiveShortcutButton,
  selectShortcutButton,
  getScale,
  getInverseScale,
  hint,
  hideSlider = false,
}: Props) => {
  const id = useId();
  const { currencySymbol, formatAmount, locale, currency } = useCurrency();
  const numericValue = parseFloat(value.toString()) || 0;
  const inverseValue = getInverseScale
    ? getInverseScale(numericValue)
    : numericValue;

  const elementValue = value
    ? isPrice && isNumber(value)
      ? formatAmount(value, 0, false)
      : value
    : "";

  const words = useMemo(
    () =>
      !!value && isPrice && isNumber(value)
        ? amountInWords(value, currency)
        : null,
    [currency, isPrice, value],
  );

  const onSliderChange = useCallback(
    (_event: Event, next: number | number[]) => {
      const newValue = getScale
        ? getScale(next as number).toString()
        : next.toString();
      handleChange(undefined, newValue);
    },
    [getScale, handleChange],
  );

  /*
   * Money chips are relabelled in the visitor's own locale ("10L" in India, "1M" in the
   * US), so a quick pick never reads in a numbering system the user does not use.
   */
  const chips = useMemo(() => {
    if (!buttonsData) {
      return buttonsData;
    }
    if (!isPrice) {
      return isROI
        ? buttonsData.map((button) =>
            isNumber(button) ? { label: `${button}%`, value: button } : button,
          )
        : buttonsData;
    }
    const compact = new Intl.NumberFormat(locale || "en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    });
    return buttonsData.map((button) => {
      const amount = isNumber(button) ? button : button.value;
      return { label: compact.format(amount), value: amount };
    });
  }, [buttonsData, isPrice, isROI, locale]);

  const showChips =
    (showSelectionButtons ?? true) &&
    !!buttonsData?.length &&
    !!isActiveShortcutButton &&
    !!selectShortcutButton;

  return (
    <div className={styles.inputContainer}>
      <div className={styles.inputWithLabel}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <TextField
          id={id}
          className={styles.input}
          placeholder={placeholder}
          variant="outlined"
          value={elementValue}
          onChange={handleChange}
          size="small"
          slotProps={{
            htmlInput: {
              inputMode: "decimal",
              className: styles.inputText,
            },
            input: {
              startAdornment: isPrice ? (
                <InputAdornment position="start" sx={{ mr: "2px" }}>
                  {currencySymbol}
                </InputAdornment>
              ) : undefined,
              endAdornment: isROI ? (
                <InputAdornment position="end">%</InputAdornment>
              ) : undefined,
            },
          }}
        />
      </div>

      {!hideSlider && (
        <Slider
          className={styles.slider}
          value={Math.min(Math.max(inverseValue, min), max)}
          aria-label={`${label} slider`}
          onChange={onSliderChange}
          min={min}
          max={max}
          step={step}
        />
      )}

      {(words || hint) && (
        <div
          className={classnames(styles.caption, { [styles.words]: !!words })}
        >
          {words ?? hint}
        </div>
      )}

      {showChips && (
        <SelectionButtonsSet
          buttonsData={chips!}
          isActive={isActiveShortcutButton!}
          onClick={selectShortcutButton!}
        />
      )}
    </div>
  );
};

export default InputElement;
