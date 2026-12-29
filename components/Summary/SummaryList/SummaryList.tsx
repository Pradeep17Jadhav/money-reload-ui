"use client";

import type { ReactNode } from "react";
import { KeyValueList, Text, Tooltip } from "uireload";

import styles from "./SummaryList.module.css";

export type SummaryEntry = {
  label: string;
  /** Already formatted for display. */
  value: ReactNode;
  /** A smaller line under the label. */
  description?: string;
  tone?: "success" | "danger";
  /** Shown over the value, such as the amount in words. */
  tooltip?: string;
  testId?: string;
};

type Props = {
  title: string;
  entries: SummaryEntry[];
  /** Content between the title and the list. */
  children?: ReactNode;
};

/** A titled list of figures, as every calculator's summary shows them. */
const SummaryList = ({ title, entries, children }: Props) => (
  <div>
    <Text
      as="h4"
      className={styles.title}
      overline
      tone="subtle"
      weight="semibold"
    >
      {title}
    </Text>
    {children}
    <KeyValueList
      className={styles.list}
      dividers
      items={entries.map(
        ({ label, value, description, tone, tooltip, testId }) => ({
          id: label,
          label,
          description,
          tone,
          value: (
            <Tooltip label={tooltip}>
              <span data-testid={testId}>{value}</span>
            </Tooltip>
          ),
        }),
      )}
    />
  </div>
);

export default SummaryList;
