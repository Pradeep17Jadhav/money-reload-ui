import ToolGuide from "@/components/Calculator/ToolGuide/ToolGuide";
import guide from "./guide";
import BankFilledIcon from "uireload/icons/BankFilled";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import FDCalculatorSummary from "@/components/FD/FDCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import FDPageInformation from "@/components/FD/FDPageInformation";

const FDPage = async () => {
  const config: Config = await getConfig();
  const { fixedDeposit } = config;
  const faqs = fixedDeposit.faqs || [];

  return (
    <CalculatorPageShell
      title="Fixed Deposit (FD) Calculator"
      subtitle="Calculate Fixed Deposit Interest & Maturity Value"
      icon={<BankFilledIcon />}
      highlights={["Quarterly compounding", "Months and years", "Live results"]}
      learn={<FDPageInformation />}
      toolId="fd-calculator-tool"
      guide={<ToolGuide toolId="fd-calculator-tool" guide={guide} />}
      faqs={<FAQs faqs={faqs} />}
    >
      <CommonCalculator
        calculatorType={CalculatorType.FD}
        Summary={FDCalculatorSummary}
      />
    </CalculatorPageShell>
  );
};

export default FDPage;
