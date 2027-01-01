import ReceiptLongFilledIcon from "uireload/icons/ReceiptLongFilled";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import IncomeTaxCalculatorWithSavedCalculations from "@/components/IncomeTax/IncomeTaxCalculatorWithSavedCalculations/IncomeTaxCalculatorWithSavedCalculations";
import { getConfig } from "@/helpers/config";
import { Config } from "@/types/ConfigTypes";
import FAQs from "@/components/Common/FAQs/FAQs";
import IncomeTaxPageInformation from "@/components/IncomeTax/IncomeTaxPageInformation";
import ToolGuide from "@/components/Calculator/ToolGuide/ToolGuide";
import guide from "./guide";

const IncomeTaxPage = async () => {
  const config: Config = await getConfig();
  const { incomeTax } = config;
  const faqs = incomeTax.faqs || [];

  return (
    <CalculatorPageShell
      title="Income Tax Calculator"
      subtitle="According to Budget February 2026"
      icon={<ReceiptLongFilledIcon />}
      highlights={[
        "Old vs new regime",
        "Slab-wise breakdown",
        "Additional income",
      ]}
      learn={<IncomeTaxPageInformation />}
      toolId="income-tax-calculator-tool"
      guide={<ToolGuide toolId="income-tax-calculator-tool" guide={guide} />}
      faqs={<FAQs faqs={faqs} />}
    >
      <IncomeTaxCalculatorWithSavedCalculations incomeTaxConfig={incomeTax} />
    </CalculatorPageShell>
  );
};

export default IncomeTaxPage;
