import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Mortgage Calculator",
  path: "/mortgage-calculator",
  howToHeading: "How to calculate a mortgage EMI with prepayments",
  steps: [
    "Enter the mortgage amount you plan to borrow.",
    "Enter the interest rate and the tenure in years and months.",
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
      question: "Does the mortgage EMI include property tax or stamp duty?",
      answer: "No. Only the loan amount, rate, tenure and prepayments are counted, so add those costs to your budget separately.",
    },
    {
      question: "How do I compare refinancing?",
      answer: "Run a second calculation with the new rate and the remaining tenure, and compare the EMI and the total interest.",
    },
    {
      question: "What does a prepayment change?",
      answer: "It reduces the balance from its month, and the schedule from there uses the smaller balance.",
    },
    {
      question: "Does a rate change during the loan alter the EMI?",
      answer: "The calculator holds the rate you enter for the whole tenure, so a change has to be modelled as a new calculation.",
    },
    {
      question: "Does the schedule show the interest paid each month?",
      answer: "Yes. The table shows, for each month, the principal, the interest and the closing balance.",
    },
    {
      question: "Is the result a lender's figure?",
      answer: "No. It is an estimate from the figures you enter, and the lender's schedule may differ slightly.",
    },
    {
      question: "Can the calculator find the tenure or the rate?",
      answer: "This page works out the EMI. Use the Loan EMI Calculator to solve for the tenure or the rate.",
    },
  ],
  related: [
    { path: "/rent-vs-buy-calculator", label: "Rent vs Buy Calculator" },
    { path: "/loan-eligibility-calculator", label: "Home Loan Eligibility Calculator" },
    { path: "/prepay-vs-invest-calculator", label: "Prepay vs Invest Calculator" },
  ],
};

export default guide;
