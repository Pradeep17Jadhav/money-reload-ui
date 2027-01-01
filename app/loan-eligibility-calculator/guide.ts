import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Home Loan Eligibility Calculator",
  path: "/loan-eligibility-calculator",
  howToHeading: "How to check how much home loan you can get",
  steps: [
    "Enter your net monthly income.",
    "Enter the EMIs you already pay each month.",
    "Enter the interest rate and the loan tenure in years.",
    "Set the share of income you want for EMIs, then read the loan amount you are eligible for.",
  ],
  limits: [
    "Net monthly income: 10,000 to 50,00,000.",
    "Existing EMIs: 0 to 20,00,000 a month.",
    "Interest rate: 5% to 20%; tenure: 1 to 30 years.",
    "Share of income for EMIs: 30% to 70%.",
  ],
  faqs: [
    {
      question: "How is the eligible loan worked out?",
      answer: "The share of income for EMIs, less the existing EMIs, is the amount available for the new loan, and the calculator works out the loan that payment supports.",
    },
    {
      question: "Why does the share of income matter?",
      answer: "Lenders cap all EMIs at a share of income. A higher share makes a larger loan possible, but leaves less for other costs.",
    },
    {
      question: "Does a higher rate lower the loan?",
      answer: "Yes. A higher rate means each EMI buys a smaller loan, so the eligible amount falls.",
    },
    {
      question: "Is the result a lender's offer?",
      answer: "No. It is an estimate from the figures you enter. A lender checks more than income and EMIs.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The figures are taken as you enter them, before any tax.",
    },
    {
      question: "What if my existing EMIs are higher than the share allowed?",
      answer: "The amount available is then zero or less, so the calculator shows no loan.",
    },
    {
      question: "Can a longer tenure raise the loan?",
      answer: "Yes. A longer tenure spreads the repayment, so the same EMI supports a larger loan.",
    },
  ],
  related: [
    { path: "/loan-emi-calculator", label: "Loan EMI Calculator" },
    { path: "/personal-loan-calculator", label: "Personal Loan EMI Calculator" },
    { path: "/prepay-vs-invest-calculator", label: "Prepay vs Invest Calculator" },
  ],
};

export default guide;
