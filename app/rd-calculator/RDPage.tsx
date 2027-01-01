import ToolGuide from "@/components/Calculator/ToolGuide/ToolGuide";
import guide from "./guide";
import EventRepeatFilledIcon from "uireload/icons/EventRepeatFilled";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import RDCalculatorSummary from "@/components/RD/RDCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import RDPageInformation from "@/components/RD/RDPageInformation";

const RDPage = async () => {
  const config: Config = await getConfig();
  const { recurringDeposit } = config;
  const faqs = recurringDeposit.faqs || [];

  return (
    <CalculatorPageShell
      title="Recurring Deposit (RD) Calculator"
      subtitle="Calculate Recurring Deposit Interest & Maturity Value"
      icon={<EventRepeatFilledIcon />}
      highlights={["Monthly deposits", "Quarterly compounding", "Live results"]}
      learn={<RDPageInformation />}
      toolId="rd-calculator-tool"
      guide={<ToolGuide toolId="rd-calculator-tool" guide={guide} />}
      faqs={<FAQs faqs={faqs} />}
    >
      <CommonCalculator
        calculatorType={CalculatorType.RD}
        Summary={RDCalculatorSummary}
      />
    </CalculatorPageShell>
  );
};

export default RDPage;
