import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import LumpsumCalculatorSummary from "@/components/Lumpsum/LumpsumCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import UnderCalculatorAd from "@/components/Ads/UnderCalculatorAd/UnderCalculatorAd";
import LumpsumPageInformation from "@/components/Lumpsum/LumpsumPageInformation";

const LumpsumPage = async () => {
  const config: Config = await getConfig();
  const { lumpsum } = config;
  const faqs = lumpsum?.faqs || [];

  return (
    <CalculatorPageShell
      title="Lumpsum Investment Calculator"
      subtitle="Calculate Lumpsum Investment Returns"
      icon={<SavingsRoundedIcon />}
      highlights={["One-time investment", "Compound growth", "Live results"]}
      learn={<LumpsumPageInformation />}
      faqs={<FAQs faqs={faqs} />}
      afterCalculator={<UnderCalculatorAd />}
    >
      <CommonCalculator
        calculatorType={CalculatorType.LUMPSUM}
        Summary={LumpsumCalculatorSummary}
      />
    </CalculatorPageShell>
  );
};

export default LumpsumPage;
