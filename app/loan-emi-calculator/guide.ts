import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Loan EMI Calculator",
  path: "/loan-emi-calculator",
  howToHeading: "How to calculate a loan EMI with prepayment",
  steps: [
    "Choose what to find: the EMI, the tenure or the rate.",
    "Enter the loan amount, the interest rate and the tenure in years and months, as the chosen option needs.",
    "Enter any prepayments or additional disbursements by month, if you expect them.",
    "Read the EMI, the total interest and the month-by-month schedule.",
  ],
  limits: [
    "Loan amount: the largest depends on the currency you choose.",
    "Interest rate: 0% to 100% a year, in steps of 0.25%.",
    "Tenure: years and months.",
    "Prepayments and additional disbursements are entered against a month.",
  ],
  faqs: [
    {
      question: "Which values can the calculator find?",
      answer: "The EMI from the rate and tenure, the tenure from the rate and EMI, or the rate from the EMI and tenure.",
    },
    {
      question: "What does a prepayment do?",
      answer: "It lowers the balance from the month you enter it, and the schedule from that month uses the smaller balance.",
    },
    {
      question: "Is the EMI the same every month?",
      answer: "Yes, unless a prepayment or a change is entered. A change affects the schedule from its month onwards.",
    },
    {
      question: "What is an additional disbursement?",
      answer: "Money paid to you after the loan starts. It is added to the balance from the month you enter it.",
    },
    {
      question: "Does the schedule show interest and principal for each month?",
      answer: "Yes. For each month the table shows the principal, the interest, any prepayment and the closing balance.",
    },
    {
      question: "Does the result include processing fees or insurance?",
      answer: "No. Only the loan amount, rate, tenure and any prepayments you enter are counted.",
    },
    {
      question: "Does the calculator check whether I qualify for the loan?",
      answer: "No. Use the Home Loan Eligibility Calculator for that question.",
    },
  ],
  related: [
    { path: "/personal-loan-calculator", label: "Personal Loan EMI Calculator" },
    { path: "/mortgage-calculator", label: "Mortgage Calculator" },
    { path: "/loan-eligibility-calculator", label: "Home Loan Eligibility Calculator" },
  ],
};

export default guide;
