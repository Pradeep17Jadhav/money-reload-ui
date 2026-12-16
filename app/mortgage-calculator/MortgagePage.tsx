import HomeWorkRoundedIcon from "@mui/icons-material/HomeWorkRounded";
import CalculatorPageShell from "@/components/Calculator/CalculatorPageShell/CalculatorPageShell";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import CommonLoanCalculator from "@/components/Common/LoanCalculator/CommonLoanCalculator/CommonLoanCalculator";
import LoanCalculatorSummary from "@/components/Loan/LoanCalculatorSummary";
import MortgagePageInformation from "@/components/Loan/PageInformation/Morgage/MortgagePageInformation";
import { PrepaymentsProvider } from "@/contexts/loan/prepaymentsContext";
import { SavedCalculationsProvider } from "@/contexts/loan/savedCalculationsContext";

const MortgagePage = async () => {
  return (
    <CalculatorPageShell
      title="Mortgage Calculator"
      subtitle="Calculate Home Loan, Mortgage, and Refinance Options With Prepayment"
      icon={<HomeWorkRoundedIcon />}
      highlights={[
        "Solve for EMI, tenure or rate",
        "Prepayments",
        "Editable schedule",
      ]}
      learn={<MortgagePageInformation />}
    >
      <SavedCalculationsProvider>
        <PrepaymentsProvider>
          <CommonLoanCalculator
            loanCalculatorType={LoanCalculatorType.HOME}
            Summary={LoanCalculatorSummary}
          />
        </PrepaymentsProvider>
      </SavedCalculationsProvider>
    </CalculatorPageShell>
  );
};

export default MortgagePage;
