import type { ReactElement } from "react";
import { screen } from "@testing-library/react";
import { getConfig } from "@/helpers/config";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import { CalculatorType } from "@/types/ConfigTypes";
import SipPage from "@/app/sip-calculator/page";
import LumpsumPage from "@/app/lumpsum-calculator/page";
import FdPage from "@/app/fd-calculator/page";
import RdPage from "@/app/rd-calculator/page";
import IncomeTaxPage from "@/app/income-tax-calculator/page";
import CalculatorsPage from "@/app/calculators/page";

/*
 * The config mock is declared without referencing any outer variable: a `jest.mock`
 * factory runs before the module body, so reading a `const` here is a TDZ error.
 * Every resolved value is supplied through the `getConfig` mock in `beforeEach`.
 */
jest.mock("@/helpers/config", () => ({
  getConfig: jest.fn(),
}));

/* The calculator's own behaviour is covered by its component suites. Stubbing it
 * here keeps these page tests about page wiring: heading + calculator slot + config. */
jest.mock("@/components/Common/CommonCalculator/CommonCalculator", () => ({
  __esModule: true,
  default: ({ calculatorType }: { calculatorType: string }) => (
    <section data-testid="common-calculator" data-calculator-type={calculatorType} />
  ),
}));

jest.mock(
  "@/components/IncomeTax/IncomeTaxCalculatorWithSavedCalculations/IncomeTaxCalculatorWithSavedCalculations",
  () => ({
    __esModule: true,
    default: ({ incomeTaxConfig }: { incomeTaxConfig: { budgets: unknown[] } }) => (
      <section
        data-testid="income-tax-calculator"
        data-budget-count={incomeTaxConfig.budgets.length}
      />
    ),
  })
);

/* The informational blocks and FAQ list are themselves async components. React 19
 * cannot render those on the client, so they are replaced here; the page shell and
 * the config-driven FAQ hand-off are what this suite is about. */
jest.mock("@/components/Common/FAQs/FAQs", () => ({
  __esModule: true,
  default: ({ faqs }: { faqs: unknown[] }) => (
    <section data-testid="faqs" data-faq-count={faqs.length} />
  ),
}));

jest.mock("@/components/SIP/SIPPageInformation", () => ({
  __esModule: true,
  default: () => <div data-testid="sip-information" />,
}));
jest.mock("@/components/Lumpsum/LumpsumPageInformation", () => ({
  __esModule: true,
  default: () => <div data-testid="lumpsum-information" />,
}));
jest.mock("@/components/FD/FDPageInformation", () => ({
  __esModule: true,
  default: () => <div data-testid="fd-information" />,
}));
jest.mock("@/components/RD/RDPageInformation", () => ({
  __esModule: true,
  default: () => <div data-testid="rd-information" />,
}));
jest.mock("@/components/IncomeTax/IncomeTaxPageInformation", () => ({
  __esModule: true,
  default: () => <div data-testid="income-tax-information" />,
}));

const mockGetConfig = getConfig as jest.Mock;

const tile = {
  label: "SIP Calculator",
  imgSrc: "/images/sip.png",
  path: "/sip-calculator",
  description: "Plan monthly investments",
};

beforeEach(() => {
  mockGetConfig.mockResolvedValue({
    SIP: { faqs: [] },
    lumpsum: { faqs: [] },
    fixedDeposit: { faqs: [] },
    recurringDeposit: { faqs: [] },
    incomeTax: { faqs: [], budgets: [{ year: 2026 }] },
    homePage: { calculatorTiles: [tile] },
  });
});

afterEach(() => {
  jest.clearAllMocks();
});

type PageCase = {
  name: string;
  Page: () => ReactElement | Promise<ReactElement>;
  heading: RegExp;
  calculatorType: CalculatorType;
};

const calculatorPages: PageCase[] = [
  {
    name: "SIP",
    Page: SipPage,
    heading: /sip calculator/i,
    calculatorType: CalculatorType.SIP,
  },
  {
    name: "Lumpsum",
    Page: LumpsumPage,
    heading: /lumpsum investment calculator/i,
    calculatorType: CalculatorType.LUMPSUM,
  },
  {
    name: "FD",
    Page: FdPage,
    heading: /fixed deposit \(fd\) calculator/i,
    calculatorType: CalculatorType.FD,
  },
  {
    name: "RD",
    Page: RdPage,
    heading: /recurring deposit \(rd\) calculator/i,
    calculatorType: CalculatorType.RD,
  },
];

describe("config-driven calculator pages", () => {
  it.each(calculatorPages)(
    "$name page renders its heading and the $calculatorType calculator",
    async ({ Page, heading, calculatorType }) => {
      await renderPageWithProviders(Page);

      expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
      expect(screen.getByTestId("common-calculator")).toHaveAttribute(
        "data-calculator-type",
        calculatorType
      );
      expect(screen.getByTestId("faqs")).toHaveAttribute("data-faq-count", "0");
      expect(mockGetConfig).toHaveBeenCalledTimes(1);
    }
  );

  it("Income tax page renders its heading and passes the configured budget to the calculator", async () => {
    await renderPageWithProviders(IncomeTaxPage);

    expect(
      screen.getByRole("heading", { name: /income tax calculator/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId("income-tax-calculator")).toHaveAttribute(
      "data-budget-count",
      "1"
    );
    expect(screen.getByTestId("faqs")).toHaveAttribute("data-faq-count", "0");
    expect(mockGetConfig).toHaveBeenCalledTimes(1);
  });

  it("Calculators page renders its heading and a link for every configured tile", async () => {
    await renderPageWithProviders(CalculatorsPage);

    expect(
      screen.getByRole("heading", { name: /our finance calculators/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SIP Calculator/ })).toHaveAttribute(
      "href",
      tile.path
    );
    expect(screen.getByText(tile.description)).toBeInTheDocument();
    expect(mockGetConfig).toHaveBeenCalledTimes(1);
  });
});
