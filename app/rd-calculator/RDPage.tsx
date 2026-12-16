import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import RDCalculatorSummary from "@/components/RD/RDCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import UnderCalculatorAd from "@/components/Ads/UnderCalculatorAd/UnderCalculatorAd";
import RDPageInformation from "@/components/RD/RDPageInformation";

const RDPage = async () => {
  const config: Config = await getConfig();
  const { recurringDeposit } = config;
  const faqs = recurringDeposit.faqs || [];

  return (
    <CalculatorPageShell
      title="Recurring Deposit (RD) Calculator"
      subtitle="Calculate Recurring Deposit Interest & Maturity Value"
      icon={<EventRepeatRoundedIcon />}
      highlights={["Monthly deposits", "Quarterly compounding", "Live results"]}
      learn={<RDPageInformation />}
      faqs={<FAQs faqs={faqs} />}
      afterCalculator={<UnderCalculatorAd />}
    >
      <CommonCalculator
        calculatorType={CalculatorType.RD}
        Summary={RDCalculatorSummary}
      />
    </CalculatorPageShell>
  );
};

export default RDPage;
