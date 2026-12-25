import { ChangeEvent, ReactNode, useCallback } from "react";
import { MonthField, SelectField, TextField } from "@/components/Elements";
import dayjs, { Dayjs } from "dayjs";
import classnames from "classnames";
import { PrepaymentInterval } from "@/hooks/Loan/usePrepayments";
import { convertPriceToInt } from "@/helpers/price";
import { isNumber } from "@/helpers/numbers";
import { useCurrency } from "@/contexts/currency";

import styles from "./PaymentInputItem.module.css";

type Props = {
  className?: string;
  amountLabel: string;
  dateLabel: string;
  amountValue: number;
  dateValue: Dayjs;
  intervalLabel: string;
  interval: PrepaymentInterval;
  size?: "small" | "medium";
  /** A control for the whole row, such as a remove button. */
  action?: ReactNode;
  onDateChange: (value: Dayjs) => void;
  onAmountChange: (amount: number) => void;
  onIntervalChange: (interval: PrepaymentInterval) => void;
};

const PaymentInputItem = ({
  className,
  amountLabel,
  dateLabel,
  amountValue,
  dateValue,
  intervalLabel,
  interval,
  size = "small",
  action,
  onAmountChange,
  onDateChange,
  onIntervalChange,
}: Props) => {
  const { formatAmount } = useCurrency();

  const elementValue =
    amountValue && isNumber(amountValue)
      ? formatAmount(amountValue, 0, false)
      : "";

  const handleAmountChange = useCallback(
    (e?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const amount = e?.target.value ? convertPriceToInt(e.target.value) : 0;
      onAmountChange(amount);
    },
    [onAmountChange],
  );

  const handleIntervalChange = useCallback(
    (value: string) => {
      onIntervalChange(value as PrepaymentInterval);
    },
    [onIntervalChange],
  );

  // Keeps the day of the date it changes, which the schedule is counted from.
  const handleDateChange = useCallback(
    (month: string | null) => {
      if (!month) {
        onDateChange(dayjs());
        return;
      }
      const [year, monthNumber] = month.split("-").map(Number);
      onDateChange(dateValue.year(year).month(monthNumber - 1));
    },
    [dateValue, onDateChange],
  );

  return (
    <div className={classnames(styles.container, className)}>
      <div className={styles.fields}>
        <TextField
          className={styles.amountInput}
          label={amountLabel}
          fullWidth
          value={elementValue}
          onChange={handleAmountChange}
          size={size}
          inputMode="decimal"
        />
        {action && <div className={styles.action}>{action}</div>}
        <SelectField
          label={intervalLabel}
          fullWidth
          value={interval}
          onValueChange={handleIntervalChange}
          className={styles.intervalInput}
          options={Object.values(PrepaymentInterval).map((option) => ({
            value: option,
            label: option,
          }))}
        />
        <MonthField
          className={styles.dateInput}
          clearable={false}
          fullWidth
          label={dateLabel}
          onValueChange={handleDateChange}
          value={dateValue.format("YYYY-MM")}
        />
      </div>
    </div>
  );
};

export default PaymentInputItem;
