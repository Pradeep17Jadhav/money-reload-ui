import ChevronDownIcon from "uireload/icons/ChevronDown";
import ChevronUpIcon from "uireload/icons/ChevronUp";
import { TableCell } from "@/components/Elements";
import { YEAR_COLUMN_WIDTH } from "../../constants";

import styles from "./CellWithExpand.module.css";

type Props = {
  value: string | number;
  align?: "center" | "left" | "right";
  isExpanded: boolean;
  key: string;
};

/**
 * The year cell, with a chevron showing whether its months are showing.
 *
 * The chevron is a plain indicator rather than a button: the whole row is the
 * control, and nesting a focusable button inside a focusable row would put two
 * stops for one action on the tab order.
 */
const CellWithExpand = ({ value, isExpanded, align }: Props) => {
  return (
    <TableCell
      style={{
        width: `${YEAR_COLUMN_WIDTH}px`,
        padding: 0,
      }}
      align={align}
    >
      <div className={styles.renderer}>
        <span className={styles.chevron} aria-hidden="true">
          {isExpanded ? <ChevronUpIcon size="1.5rem" /> : <ChevronDownIcon size="1.5rem" />}
        </span>
        {value}
      </div>
    </TableCell>
  );
};

export default CellWithExpand;