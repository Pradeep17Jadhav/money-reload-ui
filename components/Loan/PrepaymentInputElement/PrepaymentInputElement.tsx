"use client";

import { useCallback } from "react";
import { Dayjs } from "dayjs";
import PaymentInputItem from "@/components/Common/PaymentInput/PaymentInputItem";
import { PrepaymentInterval } from "@/hooks/Loan/usePrepayments";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import BookmarkAddOutlinedIcon from "@mui/icons-material/BookmarkAddOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import {
  PrepaymentsActionType,
  usePrepaymentsProvider,
} from "@/contexts/loan/prepaymentsContext";
import { useAuth } from "@/contexts/authContext";

import styles from "./PrepaymentInputElement.module.css";

type Props = {
  onSaveCalculations: () => void;
};

const PrepaymentInputElement = ({ onSaveCalculations }: Props) => {
  const { dispatch, prepayments } = usePrepaymentsProvider();
  const { isSignedIn } = useAuth();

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
      <div className={styles.heading}>
        <strong>Prepayments</strong>
        <span className={styles.hint}>
          Pay extra towards the principal once or on a schedule.
        </span>
      </div>
      <div className={styles.prepaymentsContainer}>
        {prepayments.map((prepayment, i) => (
          <div
            className={styles.prepaymentRow}
            key={prepayment.id ?? prepayment.startDate.unix() + i}
          >
            <PaymentInputItem
              className={styles.prepaymentItem}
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
            />
            <Tooltip title="Remove">
              <IconButton
                size="small"
                className={styles.removeButton}
                aria-label="Remove prepayment"
                onClick={onRemove(prepayment.startDate, prepayment.id)}
              >
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.addButton}
          onClick={onAddPrepaymentClick}
        >
          <AddRoundedIcon fontSize="small" aria-hidden="true" />
          Add Prepayment
        </button>

        {/* Saving needs a session, so the option only exists for a signed-in user. */}
        {isSignedIn && (
          <button
            type="button"
            className={styles.saveButton}
            onClick={onSaveCalculations}
          >
            <BookmarkAddOutlinedIcon fontSize="small" aria-hidden="true" />
            Save Calculations
          </button>
        )}
      </div>
    </div>
  );
};

export default PrepaymentInputElement;
