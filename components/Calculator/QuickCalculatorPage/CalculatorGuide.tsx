import type { GuideSection } from "./content";

import infoStyles from "@/components/Common/PageInformation/PageInformation.module.css";
import styles from "./CalculatorGuide.module.css";

type Props = {
  sections: GuideSection[];
};

/**
 * The explainer under a calculator, from structured content. Each section's heading is an
 * h2, so the learn section's "On this page" rail picks it up.
 */
const CalculatorGuide = ({ sections }: Props) => (
  <div className={infoStyles.pageInformation}>
    {sections.map((section) => (
      <div key={section.heading} className={styles.section}>
        <h2>{section.heading}</h2>
        {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {section.formula && <pre className={styles.formula}>{section.formula}</pre>}
        {!!section.bullets?.length && (
          <ul>
            {section.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        )}
      </div>
    ))}
  </div>
);

export default CalculatorGuide;
