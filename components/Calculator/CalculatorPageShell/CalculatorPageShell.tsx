import type { ReactNode } from "react";
import CalculatorPageHeader from "../CalculatorPageHeader/CalculatorPageHeader";

import styles from "./CalculatorPageShell.module.css";

type Props = {
  title: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  highlights?: string[];
  children: ReactNode;
};

/** The page frame every calculator shares: width, padding, hero and content rhythm. */
const CalculatorPageShell = ({
  title,
  subtitle,
  icon,
  highlights,
  children,
}: Props) => (
  <div className={styles.container}>
    <CalculatorPageHeader
      title={title}
      subtitle={subtitle}
      icon={icon}
      highlights={highlights}
    />
    <div className={styles.content}>{children}</div>
  </div>
);

export default CalculatorPageShell;
