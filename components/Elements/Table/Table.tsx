"use client";

import type { ReactNode } from "react";
import classnames from "classnames";
import {
  Table as UirTable,
  TableContainer as UirTableContainer,
} from "uireload";
import type { TableProps } from "uireload";

import styles from "./Table.module.css";

type ContainerProps = {
  children: ReactNode;
  className?: string;
  /** Draws the table on its own raised card. */
  raised?: boolean;
};

/** Lets a wide table scroll sideways inside its own box. */
export const TableContainer = ({
  children,
  className,
  raised = false,
}: ContainerProps) => (
  <UirTableContainer
    className={classnames(
      styles.container,
      { [styles.raised]: raised },
      className,
    )}
  >
    {children}
  </UirTableContainer>
);

type Props = Omit<TableProps, "size"> & {
  /** Leaves the look to `className`, for a table that turns into cards on a phone. */
  plain?: boolean;
};

/** The dense table every schedule and breakdown uses. */
export const Table = ({ className, plain = false, ...props }: Props) => (
  <UirTable
    {...props}
    className={classnames({ [styles.table]: !plain }, className)}
    size="sm"
  />
);

export { TableBody, TableCell, TableHead, TableRow } from "uireload";
