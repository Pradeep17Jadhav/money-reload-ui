import ToolGuide from "@/components/Calculator/ToolGuide/ToolGuide";
import guide from "./guide";
import BanknotesFilledIcon from "uireload/icons/BanknotesFilled";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import CommonLoanCalculator from "@/components/Common/LoanCalculator/CommonLoanCalculator/CommonLoanCalculator";
import LoanCalculatorSummary from "@/components/Loan/LoanCalculatorSummary";
import { PrepaymentsProvider } from "@/contexts/loan/prepaymentsContext";
import { SavedCalculationsProvider } from "@/contexts/loan/savedCalculationsContext";
import PersonalLoanPageInformation from "@/components/Loan/PageInformation/PersonalLoan/PersonalLoanPageInformation";

const PersonalLoanPage = async () => {
  return (
    <CalculatorPageShell
      title="Personal Loan Calculator"
      subtitle="Calculate EMI and Tenure with Prepayment Options"
      icon={<BanknotesFilledIcon />}
      highlights={[
        "Solve for EMI, tenure or rate",
        "Prepayments",
        "Editable schedule",
      ]}
      learn={<PersonalLoanPageInformation />}
      toolId="personal-loan-calculator-tool"
      guide={<ToolGuide toolId="personal-loan-calculator-tool" guide={guide} />}
    >
      <SavedCalculationsProvider>
        <PrepaymentsProvider>
          <CommonLoanCalculator
            loanCalculatorType={LoanCalculatorType.PERSONAL}
            Summary={LoanCalculatorSummary}
          />
        </PrepaymentsProvider>
      </SavedCalculationsProvider>
    </CalculatorPageShell>
  );
};

export default PersonalLoanPage;
