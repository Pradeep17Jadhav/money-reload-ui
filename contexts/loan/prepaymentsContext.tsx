"use client";

import { createContext, ReactNode, useContext, useReducer } from "react";
import dayjs, { Dayjs } from "dayjs";
import { Prepayment, PrepaymentInterval } from "@/hooks/Loan/usePrepayments";

/** Ids stay unique even for rows added within the same millisecond. */
let nextPrepaymentId = Date.now();

const getDefaultPrepayment = () => ({
  amount: 0,
  startDate: dayjs(),
  interval: PrepaymentInterval.ONE_TIME,
  id: (nextPrepaymentId += 1),
});

const defaultPrepayments: Prepayment[] = [getDefaultPrepayment()];

export enum PrepaymentsActionType {
  UPDATE_AMOUNT = "UPDATE_AMOUNT",
  UPDATE_START_DATE = "UPDATE_START_DATE",
  UPDATE_INTERVAL = "UPDATE_INTERVAL",
  ADD_PREPAYMENT = "ADD_PREPAYMENT",
  REMOVE_PREPAYMENT = "REMOVE_PREPAYMENT",
  REPLACE_PREPAYMENTS = "REPLACE_PREPAYMENTS",
}

export type PrepaymentsAction =
  | {
      type: PrepaymentsActionType.UPDATE_AMOUNT;
      startDate: Dayjs;
      /** Targets one row; preferred over `startDate`, which two rows can share. */
      id?: number;
      amount: number;
    }
  | {
      type: PrepaymentsActionType.UPDATE_START_DATE;
      startDate: Dayjs;
      /** Targets one row; preferred over `startDate`, which two rows can share. */
      id?: number;
      newStartDate: Dayjs;
    }
  | {
      type: PrepaymentsActionType.UPDATE_INTERVAL;
      startDate: Dayjs;
      /** Targets one row; preferred over `startDate`, which two rows can share. */
      id?: number;
      interval: PrepaymentInterval;
    }
  | { type: PrepaymentsActionType.ADD_PREPAYMENT }
  | {
      type: PrepaymentsActionType.REMOVE_PREPAYMENT;
      startDate: Dayjs;
      id?: number;
    }
  /** Restores a whole saved scenario in one go. */
  | {
      type: PrepaymentsActionType.REPLACE_PREPAYMENTS;
      prepayments: Prepayment[];
    };

/** The row an action is about: by id when it names one, otherwise by start month. */
const isTarget = (
  prepayment: Prepayment,
  action: { startDate: Dayjs; id?: number },
) =>
  action.id !== undefined
    ? prepayment.id === action.id
    : prepayment.startDate.isSame(action.startDate);

const prepaymentsReducer = (
  state: Prepayment[],
  action: PrepaymentsAction,
): Prepayment[] => {
  switch (action.type) {
    case PrepaymentsActionType.UPDATE_AMOUNT:
      return state.map((prepayment) =>
        isTarget(prepayment, action)
          ? { ...prepayment, amount: action.amount }
          : prepayment,
      );
    case PrepaymentsActionType.UPDATE_START_DATE:
      return state.map((prepayment) =>
        isTarget(prepayment, action)
          ? { ...prepayment, startDate: action.newStartDate }
          : prepayment,
      );
    case PrepaymentsActionType.UPDATE_INTERVAL:
      return state.map((prepayment) =>
        isTarget(prepayment, action)
          ? { ...prepayment, interval: action.interval }
          : prepayment,
      );
    case PrepaymentsActionType.ADD_PREPAYMENT:
      return [...state, getDefaultPrepayment()];
    /*
     * Replaced wholesale rather than patched row by row. A saved scenario's rows are
     * keyed by start month, and applying them one dispatch at a time would put every
     * intermediate list — half the old rows beside half the new — through the prepayment
     * expansion, which would then recompute a schedule for a scenario that never existed.
     */
    case PrepaymentsActionType.REPLACE_PREPAYMENTS:
      return action.prepayments;
    case PrepaymentsActionType.REMOVE_PREPAYMENT:
      return state.filter((prepayment) => !isTarget(prepayment, action));
    default:
      return state;
  }
};

const PrepaymentsContext = createContext<PrepaymentsContextType>({
  prepayments: [],
  dispatch: () => {},
});

type PrepaymentsContextType = {
  prepayments: Prepayment[];
  dispatch: React.Dispatch<PrepaymentsAction>;
};

export const PrepaymentsProvider = ({ children }: { children: ReactNode }) => {
  const [prepayments, dispatch] = useReducer(
    prepaymentsReducer,
    defaultPrepayments,
  );

  return (
    <PrepaymentsContext.Provider value={{ prepayments, dispatch }}>
      {children}
    </PrepaymentsContext.Provider>
  );
};

export const usePrepaymentsProvider = () => {
  const context = useContext(PrepaymentsContext);
  if (!context) {
    throw new Error("usePrepayments must be used within a PrepaymentsProvider");
  }
  return context;
};
