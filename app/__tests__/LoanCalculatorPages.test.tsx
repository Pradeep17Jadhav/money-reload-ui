import type { ReactElement } from "react";
import { screen, within } from "@testing-library/react";
import { getConfig } from "@/helpers/config";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import { LoanCalculatorType } from "@/types/ConfigTypes";
import LoanEmiPage from "@/app/loan-emi-calculator/page";
import MortgagePage from "@/app/mortgage-calculator/page";
import PersonalLoanPage from "@/app/personal-loan-calculator/page";

jest.mock("@/helpers/config", () => ({
  getConfig: jest.fn(),
}));

/*
 * These pages compose several heavy clients: the calculator itself drives
 * amortisation/chart hooks and the saved-calculation provider talks to the API.
 * Only the shell is under test here, so those children are replaced by stubs that
 * expose the props the page hands them.
 */
jest.mock("@/contexts/loan/savedCalculationsContext", () => ({
  SavedCalculationsProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="saved-calculations-provider">{children}</div>
  ),
}));

jest.mock(
  "@/components/Loan/LoanCalculatorWithSavedCalculations/LoanCalculatorWithSavedCalculations",
  () => ({
    __esModule: true,
    default: ({ subtitle }: { subtitle: string }) => (
      <section data-testid="loan-calculator" data-subtitle={subtitle} />
    ),
  })
);

jest.mock(
  "@/components/Common/LoanCalculator/CommonLoanCalculator/CommonLoanCalculator",
  () => ({
    __esModule: true,
    default: ({ loanCalculatorType }: { loanCalculatorType: string }) => (
      <section
        data-testid="loan-calculator"
        data-calculator-type={loanCalculatorType}
      />
    ),
  })
);

jest.mock("@/components/Common/FAQs/FAQs", () => ({
  __esModule: true,
  default: ({ faqs }: { faqs: unknown[] }) => (
    <section data-testid="faqs" data-faq-count={faqs.length} />
  ),
}));

jest.mock("@/components/Loan/LoanPageInformation", () => ({
  __esModule: true,
  default: () => <div data-testid="loan-information" />,
}));
jest.mock("@/components/Loan/PageInformation/Morgage/MortgagePageInformation", () => ({
  __esModule: true,
  default: () => <div data-testid="mortgage-information" />,
}));
jest.mock(
  "@/components/Loan/PageInformation/PersonalLoan/PersonalLoanPageInformation",
  () => ({
    __esModule: true,
    default: () => <div data-testid="personal-loan-information" />,
  })
);

const mockGetConfig = getConfig as jest.Mock;

beforeEach(() => {
  mockGetConfig.mockResolvedValue({ loanEMI: { faqs: [] } });
});

afterEach(() => {
  jest.clearAllMocks();
});

type LoanPageCase = {
  name: string;
  Page: () => ReactElement | Promise<ReactElement>;
  heading: RegExp;
  subtitle: string;
  calculatorType?: LoanCalculatorType;
  informationTestId: string;
};

const loanPages: LoanPageCase[] = [
  {
    name: "Loan EMI",
    Page: LoanEmiPage,
    heading: /loan emi and tenure calculator/i,
    subtitle: "Calculate Home, Personal & Car Loans With Prepayment",
    informationTestId: "loan-information",
  },
  {
    name: "Mortgage",
    Page: MortgagePage,
    heading: /mortgage calculator/i,
    subtitle: "Calculate Home Loan, Mortgage, and Refinance Options With Prepayment",
    calculatorType: LoanCalculatorType.HOME,
    informationTestId: "mortgage-information",
  },
  {
    name: "Personal loan",
    Page: PersonalLoanPage,
    heading: /personal loan calculator/i,
    subtitle: "Calculate EMI and Tenure with Prepayment Options",
    calculatorType: LoanCalculatorType.PERSONAL,
    informationTestId: "personal-loan-information",
  },
];

describe("loan calculator pages", () => {
  it.each(loanPages)(
    "$name page renders its heading, subtitle and calculator inside the saved-scenarios provider",
    async ({
      Page,
      heading,
      subtitle,
      calculatorType,
      informationTestId,
    }) => {
      await renderPageWithProviders(Page);

      expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
      // The two dedicated loan pages render their own subtitle; the EMI page passes
      // its subtitle straight to the calculator child instead.
      if (calculatorType) {
        expect(screen.getByText(subtitle)).toBeInTheDocument();
      }
      expect(screen.getByTestId(informationTestId)).toBeInTheDocument();

      const provider = screen.getByTestId("saved-calculations-provider");
      const calculator = within(provider).getByTestId("loan-calculator");
      if (calculatorType) {
        expect(calculator).toHaveAttribute(
          "data-calculator-type",
          calculatorType
        );
      } else {
        expect(calculator).toHaveAttribute("data-subtitle", subtitle);
      }
    }
  );

  it("passes the configured FAQs to the loan EMI page", async () => {
    await renderPageWithProviders(LoanEmiPage);

    expect(screen.getByTestId("faqs")).toHaveAttribute("data-faq-count", "0");
    expect(mockGetConfig).toHaveBeenCalledTimes(1);
  });
});
