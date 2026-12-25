"use client";

import { Tooltip } from "uireload";
import { useCallback } from "react";
import { ActionButton, IconButton } from "@/components/Elements";
import { Dayjs } from "dayjs";
import PaymentInputItem from "@/components/Common/PaymentInput/PaymentInputItem";
import { PrepaymentInterval } from "@/hooks/Loan/usePrepayments";
import AddIcon from "uireload/icons/Add";
import DeleteOutlinedIcon from "uireload/icons/DeleteOutlined";
import {
  PrepaymentsActionType,
  usePrepaymentsProvider,
} from "@/contexts/loan/prepaymentsContext";

import styles from "./PrepaymentInputElement.module.css";

const PrepaymentInputElement = () => {
  const { dispatch, prepayments } = usePrepaymentsProvider();

  const onPrepaymentChange = useCallback(
    (startDate: Dayjs, id: number) => (newAmount: number) => {
      dispatch({
        type: PrepaymentsActionType.UPDATE_AMOUNT,
        startDate,
        id,
        amount: newAmount,
      });
    },
    [dispatch],
  );

  const onIntervalChange = useCallback(
    (startDate: Dayjs, id: number) => (newInterval: PrepaymentInterval) => {
      dispatch({
        type: PrepaymentsActionType.UPDATE_INTERVAL,
        startDate,
        id,
        interval: newInterval,
      });
    },
    [dispatch],
  );

  const onStartDateChange = useCallback(
    (startDate: Dayjs, id: number) => (newStartDate: Dayjs) => {
      dispatch({
        type: PrepaymentsActionType.UPDATE_START_DATE,
        startDate,
        id,
        newStartDate,
      });
    },
    [dispatch],
  );

  const onRemove = useCallback(
    (startDate: Dayjs, id: number) => () => {
      dispatch({
        type: PrepaymentsActionType.REMOVE_PREPAYMENT,
        startDate,
        id,
      });
    },
    [dispatch],
  );

  const onAddPrepaymentClick = useCallback(() => {
    dispatch({
      type: PrepaymentsActionType.ADD_PREPAYMENT,
    });
  }, [dispatch]);

  return (
    <div className={styles.inputContainer}>
      <div className={styles.header}>
        <div className={styles.heading}>
          <strong>Prepayments</strong>
          <span className={styles.hint}>Pay extra, once or on a schedule.</span>
        </div>
        <ActionButton
          size="sm"
          variant="soft"
          startIcon={<AddIcon />}
          onClick={onAddPrepaymentClick}
        >
          Add Prepayment
        </ActionButton>
      </div>

      {prepayments.length > 0 && (
        <div className={styles.prepaymentsContainer}>
          {prepayments.map((prepayment, i) => (
            <PaymentInputItem
              key={prepayment.id ?? prepayment.startDate.unix() + i}
              className={styles.prepaymentRow}
              intervalLabel="Interval"
              amountLabel="Prepayment Amount"
              dateLabel="Start Month"
              interval={prepayment.interval}
              amountValue={prepayment.amount}
              dateValue={prepayment.startDate}
              onAmountChange={onPrepaymentChange(
                prepayment.startDate,
                prepayment.id,
              )}
              onDateChange={onStartDateChange(
                prepayment.startDate,
                prepayment.id,
              )}
              onIntervalChange={onIntervalChange(
                prepayment.startDate,
                prepayment.id,
              )}
              action={
                <Tooltip label="Remove">
                  <IconButton
                    size="sm"
                    className={styles.removeButton}
                    aria-label="Remove prepayment"
                    onClick={onRemove(prepayment.startDate, prepayment.id)}
                  >
                    <DeleteOutlinedIcon size="1.25rem" />
                  </IconButton>
                </Tooltip>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PrepaymentInputElement;
