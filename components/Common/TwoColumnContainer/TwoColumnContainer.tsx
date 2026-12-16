import classnames from "classnames";
import styles from "./TwoColumnContainer.module.css";

type Props = {
  leftColumn: React.ReactNode;
  rightColumn: React.ReactNode;
  /** Keeps the right column in view while the left one scrolls (calculator results). */
  stickyRight?: boolean;
  className?: string;
};

/**
 * Inputs beside results on wide screens, stacked on narrow ones.
 *
 * Pure CSS grid. The v1 version measured the viewport in JS through `useMediaQuery`,
 * which rendered the wrong layout for a frame on every load.
 */
const TwoColumnContainer = ({
  leftColumn,
  rightColumn,
  stickyRight = false,
  className,
}: Props) => (
  <div className={classnames(styles.columnsContainer, className)}>
    <div className={styles.leftColumn}>{leftColumn}</div>
    <div
      className={classnames(styles.rightColumn, {
        [styles.sticky]: stickyRight,
      })}
    >
      {rightColumn}
    </div>
  </div>
);

export default TwoColumnContainer;
