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
  /** The explainer article. Rendered in the "Learn" section with a contents rail. */
  learn?: ReactNode;
  /** The FAQ list, shown beside the article's end. */
  faqs?: ReactNode;
  /** The id of the element that holds the calculator, so that its guide can tell when it is used. */
  toolId?: string;
  /** The tool's guide, shown under the calculator and removed once the tool is used. */
  guide?: ReactNode;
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
  learn,
  faqs,
  toolId,
  guide,
}: Props) => (
  <div className={styles.container}>
    <CalculatorPageHeader
      title={title}
      subtitle={subtitle}
      icon={icon}
      highlights={highlights}
    />
    <div className={styles.calculator} id={toolId}>
      {children}
    </div>
    {guide}
    <RelatedCalculators />
    {(learn || faqs) && <LearnSection faqs={faqs}>{learn}</LearnSection>}
  </div>
);

export default CalculatorPageShell;
