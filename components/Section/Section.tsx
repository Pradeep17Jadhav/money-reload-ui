import { ReactNode, Ref } from "react";
import classnames from "classnames";
import { SectionHeader } from "@/components/Elements";

import styles from "./Section.module.css";

type Props = {
  children: ReactNode;
  title?: string;
  /** A short line under the title. */
  subtitle?: ReactNode;
  /** Controls shown on the right of the title row, such as a toggle or a button. */
  actions?: ReactNode;
  /** Shrinks to its content instead of filling the column's height. */
  autoHeight?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * The v2 card surface every calculator panel and summary sits on.
 *
 * Purely presentational. The v1 version tracked the pointer across the whole document
 * and re-rendered the card (and every input inside it) on each mouse move; the hover
 * treatment is CSS-only now, so typing into a calculator never competes with it.
 */
const Section = ({
  children,
  title,
  subtitle,
  actions,
  autoHeight = false,
  className,
  ref,
}: Props) => (
  <section
    className={classnames(styles.section, className, {
      [styles.fullHeight]: !autoHeight,
    })}
    ref={ref}
  >
    {(!!title?.length || actions) && (
      <SectionHeader
        actions={actions}
        className={styles.header}
        classNames={{
          actions: styles.actions,
          copy: styles.heading,
          description: styles.subtitle,
          title: styles.title,
        }}
        description={subtitle || undefined}
        layout="split"
        size="sm"
        title={title}
        titleAs="h3"
      />
    )}
    {children}
  </section>
);

export default Section;
