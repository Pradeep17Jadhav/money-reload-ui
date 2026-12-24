"use client";

import { ChangeEvent, useCallback } from "react";
import Section from "@/components/Section/Section";
import { Budget } from "@/types/ConfigTypes";
import { SelectField } from "@/components/Elements";
import InputElement from "@/components/Common/InputElement/InputElement";
import { defaultIncome } from "./constants";
import LargeButton from "@/components/Buttons/LargeButton/LargeButton";
import ToggleRow from "@/components/Common/ToggleRow/ToggleRow";
import ViewResultsButton from "@/components/Calculator/ViewResultsButton/ViewResultsButton";
import { INCOME_STEP, MAX_INCOME, MIN_INCOME } from "@/constants/calculator";

import styles from "./IncomeTaxInput.module.css";

type Props = {
  handleIncomeChange: (
    e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    income?: string,
  ) => void;
  onBudgetSelectionChange: (index: string) => void;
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
      <SelectField
        className={styles.year}
        fullWidth
        size="medium"
        label="Year Of Taxation"
        value={budgetIndex.toString()}
        onValueChange={onBudgetSelectionChange}
        options={budgets.map((budget, index) => ({
          value: index.toString(),
          label: `Financial Year ${budget.financialYear} (AY ${budget.assessmentYear})`,
        }))}
      />

      <SelectField
        className={styles.regime}
        fullWidth
        size="medium"
        label="Tax Regime"
        value={budgets[budgetIndex].regime}
        options={[
          {
            value: budgets[budgetIndex].regime,
            label: `${budgets[budgetIndex].regime} Tax Regime`,
          },
        ]}
      />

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
