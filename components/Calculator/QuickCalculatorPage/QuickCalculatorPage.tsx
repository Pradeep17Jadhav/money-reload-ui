import type { Metadata } from "next";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import QuickCalculator from "@/components/Calculator/QuickCalculator/QuickCalculator";
import type { CalculatorId } from "@/components/Calculator/QuickCalculator/definitions";
import FAQs from "@/components/Common/FAQs/FAQs";
import UnderCalculatorAd from "@/components/Ads/UnderCalculatorAd/UnderCalculatorAd";
import { findCalculator } from "@/constants/calculatorCatalog";
import CalculatorGuide from "./CalculatorGuide";
import { QUICK_PAGES } from "./content";

type Props = {
  id: CalculatorId;
};

/** Search metadata for a quick calculator's route, from its page content. */
export const quickCalculatorMetadata = (id: CalculatorId): Metadata => {
  const { meta } = QUICK_PAGES[id];
  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    openGraph: { title: meta.title, description: meta.description },
  };
};

/**
 * A complete calculator page for any quick calculator: the shared shell (header, related
 * calculators, learn section) around the calculator, with the guide and FAQs from content.
 */
const QuickCalculatorPage = ({ id }: Props) => {
  const content = QUICK_PAGES[id];
  const Icon = findCalculator(content.path)?.icon;

  return (
    <CalculatorPageShell
      title={content.title}
      subtitle={content.subtitle}
      icon={Icon ? <Icon /> : undefined}
      highlights={content.highlights}
      learn={<CalculatorGuide sections={content.guide} />}
      faqs={<FAQs faqs={content.faqs} />}
      afterCalculator={<UnderCalculatorAd />}
    >
      <QuickCalculator id={id} />
    </CalculatorPageShell>
  );
};

export default QuickCalculatorPage;
