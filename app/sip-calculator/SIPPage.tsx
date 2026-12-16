import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import SIPCalculatorSummary from "@/components/SIP/SIPCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import SIPPageInformation from "@/components/SIP/SIPPageInformation";
import UnderCalculatorAd from "@/components/Ads/UnderCalculatorAd/UnderCalculatorAd";

const SIPPage = async () => {
  const config: Config = await getConfig();
  const { SIP } = config;
  const faqs = SIP.faqs || [];

  return (
    <CalculatorPageShell
      title="SIP Calculator"
      subtitle="Calculate SIP Returns With Annual Step up and Initial Investment"
      icon={<TrendingUpRoundedIcon />}
      highlights={["Annual step-up", "Initial investment", "Live results"]}
      learn={<SIPPageInformation />}
      faqs={<FAQs faqs={faqs} />}
      afterCalculator={<UnderCalculatorAd />}
    >
      <CommonCalculator
        calculatorType={CalculatorType.SIP}
        Summary={SIPCalculatorSummary}
      />
    </CalculatorPageShell>
  );
};

export default SIPPage;
