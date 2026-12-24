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

/** The dense table every schedule and breakdown uses. */
export const Table = ({ className, ...props }: Omit<TableProps, "size">) => (
  <UirTable
    {...props}
    className={classnames(styles.table, className)}
    size="sm"
  />
);

export { TableBody, TableCell, TableHead, TableRow } from "uireload";
