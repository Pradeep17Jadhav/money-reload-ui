import TrendingUpIcon from "uireload/icons/TrendingUp";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import SIPCalculatorSummary from "@/components/SIP/SIPCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import SIPPageInformation from "@/components/SIP/SIPPageInformation";
import ToolGuide from "@/components/Calculator/ToolGuide/ToolGuide";
import sipGuide from "./guide";

const SIPPage = async () => {
  const config: Config = await getConfig();
  const { SIP } = config;
  const faqs = SIP.faqs || [];

  return (
    <CalculatorPageShell
      title="SIP Calculator"
      subtitle="Calculate SIP Returns With Annual Step up and Initial Investment"
      icon={<TrendingUpIcon />}
      highlights={["Annual step-up", "Initial investment", "Live results"]}
      learn={<SIPPageInformation />}
      faqs={<FAQs faqs={faqs} />}
      toolId="sip-calculator-tool"
      guide={<ToolGuide toolId="sip-calculator-tool" guide={sipGuide} />}
    >
      <CommonCalculator
        calculatorType={CalculatorType.SIP}
        Summary={SIPCalculatorSummary}
      />
    </CalculatorPageShell>
  );
};

export default SIPPage;
