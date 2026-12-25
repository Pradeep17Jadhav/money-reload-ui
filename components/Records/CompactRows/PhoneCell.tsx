import type { ReactNode } from "react";

import styles from "./CompactRows.module.css";

/**
 * Where a column goes when the table is as narrow as a phone.
 *
 * - `fact`: a small figure under its heading, three to a line. The default.
 * - `lead`: the figure that matters, at the end of the first line, beside the name.
 * - `plain`: text that needs no heading, such as a category, in one running line.
 * - `labelled`: like `plain`, with its heading in front.
 * - `hidden`: left out, for what the other columns already say. A tablet leaves it out too.
 */
export type PhoneRole = "fact" | "lead" | "plain" | "labelled" | "hidden";

/** Marks a cell for the styles in `CompactRows.module.css`. Changes nothing on a wide screen. */
const PhoneCell = ({
  children,
  role = "fact",
}: {
  children: ReactNode;
  role?: PhoneRole | "actions";
}) => {
  // "-" stands for nothing recorded. In a running line of text it says less than leaving it out.
  const isEmpty = children === "-" && (role === "plain" || role === "labelled");

  return (
    <span
      className={styles.cell}
      data-empty={isEmpty || undefined}
      data-phone={isEmpty ? "hidden" : role}
    >
      {children}
    </span>
  );
};

export default PhoneCell;
