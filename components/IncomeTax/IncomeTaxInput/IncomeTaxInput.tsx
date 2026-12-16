"use client";

import { ChangeEvent, useCallback } from "react";
import Section from "@/components/Section/Section";
import { Budget } from "@/types/ConfigTypes";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
} from "@mui/material";
import InputElement from "@/components/Common/InputElement/InputElement";
import { defaultIncome } from "./constants";
import LargeButton from "@/components/Buttons/LargeButton/LargeButton";
import ToggleRow from "@/components/Common/ToggleRow/ToggleRow";
import ViewResultsButton from "@/components/Calculator/ViewResultsButton/ViewResultsButton";
import { INCOME_STEP, MAX_INCOME, MIN_INCOME } from "@/constants/calculator";

type Props = {
  handleIncomeChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    income?: string,
  ) => void;
  onBudgetSelectionChange: (event: SelectChangeEvent) => void;
  toggleStdDeduction: () => void;
  onCalculate: () => void;
  budgets: Budget[];
  isValidForm: boolean;
  standardDeduction: number;
  income: number;
  budgetIndex: number;
  /**
   * Opens the save dialog. Absent for an anonymous visitor — the whole saved-calculations feature
   * is behind a session, so there is nothing the button could do.
   */
  onSave?: () => void;
  /**
   * A scenario is only worth saving once there are figures in it, so an empty calculator cannot be
   * snapshotted into a list the user then has to recognise by name alone.
   */
  isSaveDisabled?: boolean;
};

const IncomeTaxInput = ({
  handleIncomeChange,
  onBudgetSelectionChange,
  toggleStdDeduction,
  onCalculate,
  isValidForm,
  budgets,
  standardDeduction,
  income,
  budgetIndex,
  onSave,
  isSaveDisabled,
}: Props) => {
  const isActiveIncomeButton = useCallback(
    (selectedIncome: number) => selectedIncome === income,
    [income],
  );

  const selectIncome = useCallback(
    (income: number) => () => handleIncomeChange(undefined, income.toString()),
    [handleIncomeChange],
  );

  return (
    <Section title="Income Details">
      <FormControl margin="normal" fullWidth>
        <InputLabel>Year Of Taxation</InputLabel>
        <Select
          value={budgetIndex.toString()}
          label="Year Of Taxation"
          onChange={onBudgetSelectionChange}
        >
          {budgets.map((budget, index) => (
            <MenuItem key={budget.assessmentYear} value={index}>
              {`Financial Year ${budget.financialYear} (AY ${budget.assessmentYear})`}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl margin="normal" fullWidth sx={{ mb: 3 }}>
        <InputLabel>Tax Regime</InputLabel>
        <Select
          key={budgets[budgetIndex].regime}
          value={budgets[budgetIndex].regime}
          label="Tax Regime"
        >
          <MenuItem value={budgets[budgetIndex].regime}>
            {`${budgets[budgetIndex].regime} Tax Regime`}
          </MenuItem>
        </Select>
      </FormControl>

      <InputElement
        value={income}
        buttonsData={defaultIncome}
        label="Annual income"
        placeholder="25,00,000"
        isPrice={true}
        handleChange={handleIncomeChange}
        isActiveShortcutButton={isActiveIncomeButton}
        selectShortcutButton={selectIncome}
        min={MIN_INCOME}
        max={MAX_INCOME / 10}
        step={INCOME_STEP}
        showSelectionButtons
      />

      <ToggleRow
        label="Use standard deduction (salaried employees)"
        description="Deducted from salary income before tax is worked out."
        checked={!!standardDeduction}
        onChange={toggleStdDeduction}
      />
      <ViewResultsButton onClick={onCalculate} disabled={!isValidForm} />

      {/*
       * Only when the caller offers it, which it does for a signed-in user only. Placed after
       * the inputs rather than beside CALCULATE so the two read in the order they are used:
       * fill the figures in, then keep them.
       */}
      {onSave && (
        <LargeButton
          onClick={onSave}
          disabled={isSaveDisabled}
          centered
          data-testid="save-income-tax-calculation"
        >
          Save calculation
        </LargeButton>
      )}
    </Section>
  );
};

export default IncomeTaxInput;
