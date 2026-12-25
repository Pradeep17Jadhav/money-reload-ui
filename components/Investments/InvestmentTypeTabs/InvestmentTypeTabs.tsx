"use client";

import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import { labelForEnumValue } from "@/constants/investments";
import type { InvestmentType } from "@/types/FinanceTypes";

import styles from "./InvestmentTypeTabs.module.css";

const EVERYTHING = "everything";

type Props = {
  /** The types the user actually holds, so no empty tab is ever offered. */
  typesPresent: InvestmentType[];
  /** `null` is the "everything" table. */
  selected: InvestmentType | null;
  onSelect: (type: InvestmentType | null) => void;
};

/**
 * One table per kind of holding.
 *
 * **A tab per type the user actually owns**, rather than a seventeen-way menu of which two are
 * used. The point of splitting the tables is that each kind's figures differ; offering a tab for
 * a kind nobody holds would put the breadth of the vocabulary on screen as though it were a
 * summary of what the user has — the opposite of what it means.
 *
 * "Everything" appears only once there is more than one kind, because with a single kind it
 * would be that kind's table under a vaguer name.
 */
const InvestmentTypeTabs = ({ typesPresent, selected, onSelect }: Props) => {
  if (typesPresent.length === 0) {
    return null;
  }

  const options = typesPresent.map((type) => ({
    value: type as string,
    label: labelForEnumValue(type),
  }));

  return (
    <SegmentedTabs
      align="start"
      ariaLabel="Kind of holding"
      className={styles.tabs}
      onChange={(value) =>
        onSelect(value === EVERYTHING ? null : (value as InvestmentType))
      }
      options={
        options.length > 1
          ? [{ value: EVERYTHING, label: "Everything" }, ...options]
          : options
      }
      value={selected ?? EVERYTHING}
    />
  );
};

export default InvestmentTypeTabs;
