import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Personal Loan EMI Calculator",
  path: "/personal-loan-calculator",
  howToHeading: "How to calculate a personal loan EMI",
  steps: [
    "Enter the personal loan amount you plan to borrow.",
    "Enter the interest rate from your loan offer and the tenure in years and months.",
    "Enter any prepayments you expect, by month.",
    "Read the EMI, the total interest and the balance schedule.",
  ],
  limits: [
    "Loan amount: the largest depends on the currency you choose.",
    "Interest rate: 0% to 100% a year, in steps of 0.25%.",
    "Tenure: years and months.",
    "Prepayments are entered against a month.",
  ],
  faqs: [
    {
      question: "Does a processing fee change the EMI?",
      answer: "No. Fees and charges are not counted, so add them to the cost of the loan yourself.",
    },
    {
      question: "Is the interest rate fixed for the whole loan?",
      answer: "The calculator holds the rate you enter for the whole tenure. Enter the rate in your offer and check the lender's terms for any change.",
    },
    {
      question: "What happens when I prepay?",
      answer: "The balance falls from that month, and the schedule from then on uses the smaller balance.",
    },
    {
      question: "Can I enter a personal loan in another currency?",
      answer: "Yes. Choose the currency first; the largest loan the calculator accepts depends on it.",
    },
    {
      question: "Does the schedule show principal and interest for each month?",
      answer: "Yes, the table gives those for every month, with the closing balance.",
    },
    {
      question: "Is the EMI the same every month?",
      answer: "Yes, unless a prepayment is entered, which changes the schedule from its month onwards.",
    },
    {
      question: "Does the calculator check my eligibility for a loan?",
      answer: "No. It works out the cost of a loan you have been offered or are considering.",
    },
  ],
  related: [
    { path: "/loan-emi-calculator", label: "Loan EMI Calculator" },
    { path: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
    { path: "/loan-eligibility-calculator", label: "Home Loan Eligibility Calculator" },
  ],
};

export default guide;
