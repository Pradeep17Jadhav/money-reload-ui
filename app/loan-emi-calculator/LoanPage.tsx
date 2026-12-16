import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { getConfig } from "@/helpers/config";
import { Config } from "@/types/ConfigTypes";
import LoanPageInformation from "@/components/Loan/LoanPageInformation";
import FAQs from "@/components/Common/FAQs/FAQs";
import { SavedCalculationsProvider } from "@/contexts/loan/savedCalculationsContext";
import LoanCalculatorWithSavedCalculations from "@/components/Loan/LoanCalculatorWithSavedCalculations/LoanCalculatorWithSavedCalculations";

const LoanPage = async () => {
  const config: Config = await getConfig();
  const { loanEMI } = config;
  const faqs = loanEMI.faqs || [];

  return (
    <CalculatorPageShell
      title="Loan EMI and Tenure Calculator"
      icon={<CalculateRoundedIcon />}
      highlights={[
        "Solve for EMI, tenure or rate",
        "Prepayments",
        "Editable schedule",
      ]}
      learn={<LoanPageInformation />}
      faqs={<FAQs faqs={faqs} />}
    >
      <SavedCalculationsProvider>
        <LoanCalculatorWithSavedCalculations subtitle="Calculate Home, Personal & Car Loans With Prepayment" />
      </SavedCalculationsProvider>
    </CalculatorPageShell>
  );
};

export default LoanPage;
