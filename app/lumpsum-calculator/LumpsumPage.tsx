import ToolGuide from "@/components/Calculator/ToolGuide/ToolGuide";
import guide from "./guide";
import PiggyBankFilledIcon from "uireload/icons/PiggyBankFilled";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import LumpsumCalculatorSummary from "@/components/Lumpsum/LumpsumCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import LumpsumPageInformation from "@/components/Lumpsum/LumpsumPageInformation";

const LumpsumPage = async () => {
  const config: Config = await getConfig();
  const { lumpsum } = config;
  const faqs = lumpsum?.faqs || [];

  return (
    <CalculatorPageShell
      title="Lumpsum Investment Calculator"
      subtitle="Calculate Lumpsum Investment Returns"
      icon={<PiggyBankFilledIcon />}
      highlights={["One-time investment", "Compound growth", "Live results"]}
      learn={<LumpsumPageInformation />}
      toolId="lumpsum-calculator-tool"
      guide={<ToolGuide toolId="lumpsum-calculator-tool" guide={guide} />}
      faqs={<FAQs faqs={faqs} />}
    >
      <CommonCalculator
        calculatorType={CalculatorType.LUMPSUM}
        Summary={LumpsumCalculatorSummary}
      />
    </CalculatorPageShell>
  );
};

export default LumpsumPage;
