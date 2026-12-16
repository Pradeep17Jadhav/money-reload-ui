import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { CalculatorType, Config } from "@/types/ConfigTypes";
import CommonCalculator from "@/components/Common/CommonCalculator/CommonCalculator";
import FDCalculatorSummary from "@/components/FD/FDCalculatorSummary";
import FAQs from "@/components/Common/FAQs/FAQs";
import UnderCalculatorAd from "@/components/Ads/UnderCalculatorAd/UnderCalculatorAd";
import FDPageInformation from "@/components/FD/FDPageInformation";

const FDPage = async () => {
  const config: Config = await getConfig();
  const { fixedDeposit } = config;
  const faqs = fixedDeposit.faqs || [];

  return (
    <CalculatorPageShell
      title="Fixed Deposit (FD) Calculator"
      subtitle="Calculate Fixed Deposit Interest & Maturity Value"
      icon={<AccountBalanceRoundedIcon />}
      highlights={["Quarterly compounding", "Months and years", "Live results"]}
    >
      <CommonCalculator
        calculatorType={CalculatorType.FD}
        Summary={FDCalculatorSummary}
      />
      <UnderCalculatorAd />
      <FDPageInformation />
      <FAQs faqs={faqs} />
    </CalculatorPageShell>
  );
};

export default FDPage;
