import type { Metadata } from "next";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import PageInformation from "@/components/Common/PageInformation/PageInformation";
import FAQs from "@/components/Common/FAQs/FAQs";
import { catalogEntry } from "@/constants/calculatorCatalog";
import EngineCalculator from "./EngineCalculator";
import { CALCULATOR_CONTENT } from "./content";
import { pageMetadata } from "@/helpers/seo";
import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import ToolGuide from "@/components/Calculator/ToolGuide/ToolGuide";
import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** Page metadata for an engine calculator, from its content entry. */
export const engineMetadata = (id: string): Metadata => {
  const content = CALCULATOR_CONTENT[id];
  return pageMetadata({
    path: content.path,
    title: content.metaTitle,
    description: content.metaDescription,
  });
};

/** A whole calculator page for an engine calculator: header, calculator, explainer, FAQs. */
const EnginePage = ({ id, guide }: { id: string; guide?: ToolGuideContent }) => {
  const content = CALCULATOR_CONTENT[id];
  const entry = catalogEntry(content.path);
  const Icon = entry?.icon;
  const toolId = `${content.path.replace(/^\//, "")}-tool`;

  return (
    <>
      <ToolJsonLd
        path={content.path}
        name={content.title}
        description={content.metaDescription}
      />
      <CalculatorPageShell
        title={content.title}
        subtitle={content.subtitle}
        icon={Icon ? <Icon /> : undefined}
        highlights={content.highlights}
        learn={
          <PageInformation>
            {content.learn.map((block) => (
              <div key={block.heading}>
                <h2>{block.heading}</h2>
                {block.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
                {block.bullets && (
                  <ul>
                    {block.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </PageInformation>
        }
        faqs={<FAQs faqs={content.faqs} />}
        toolId={toolId}
        guide={guide && <ToolGuide toolId={toolId} guide={guide} />}
      >
        <EngineCalculator id={id} indiaOnly={entry?.region === "IN"} />
      </CalculatorPageShell>
    </>
  );
};

export default EnginePage;
