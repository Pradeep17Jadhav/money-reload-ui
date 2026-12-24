"use client";

import { Table, TableCell, TableContainer } from "uireload";
import type { TableCellProps, TableProps } from "uireload";

/** A table inside a blog post, with lines between its columns. It scrolls sideways when it is wide. */
const BlogTable = (props: TableProps) => (
  <TableContainer>
    <Table bordered {...props} />
  </TableContainer>
);

type CellProps = TableCellProps & {
  /** The older posts mark their last column. The table finds it by itself now. */
  isLastColumn?: boolean;
};

export const BlogTableCell = ({ isLastColumn, ...props }: CellProps) => {
  void isLastColumn;

  return <TableCell {...props} />;
};

export default BlogTable;
