import type { ReactNode } from "react";
import CalculatorPageHeader from "../CalculatorPageHeader/CalculatorPageHeader";
import LearnSection from "../LearnSection/LearnSection";
import RelatedCalculators from "../RelatedCalculators/RelatedCalculators";

import styles from "./CalculatorPageShell.module.css";

type Props = {
  title: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  highlights?: string[];
  /** The calculator itself (its own Workbench of inputs and results). */
  children: ReactNode;
  /** Anything that sits right under the calculator, such as an ad slot. */
  afterCalculator?: ReactNode;
  /** The explainer article. Rendered in the "Learn" section with a contents rail. */
  learn?: ReactNode;
  /** The FAQ list, shown beside the article's end. */
  faqs?: ReactNode;
};

/**
 * The page frame every calculator shares, top to bottom:
 * a compact header, the calculator workbench (full width), other calculators to try next,
 * then the explainer article with a sticky table of contents and the FAQs.
 */
const CalculatorPageShell = ({
  title,
  subtitle,
  icon,
  highlights,
  children,
  afterCalculator,
  learn,
  faqs,
}: Props) => (
  <div className={styles.container}>
    <CalculatorPageHeader
      title={title}
      subtitle={subtitle}
      icon={icon}
      highlights={highlights}
    />
    <div className={styles.calculator}>{children}</div>
    {afterCalculator}
    <RelatedCalculators />
    {(learn || faqs) && <LearnSection faqs={faqs}>{learn}</LearnSection>}
  </div>
);

export default CalculatorPageShell;
