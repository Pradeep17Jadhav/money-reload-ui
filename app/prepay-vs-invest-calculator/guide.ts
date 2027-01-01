import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Prepay vs Invest Calculator",
  path: "/prepay-vs-invest-calculator",
  howToHeading: "How to decide between prepaying a loan and investing",
  steps: [
    "Enter the loan outstanding and its interest rate.",
    "Enter the years left on the loan.",
    "Enter the spare money you could use, and the return you expect from investing it.",
    "Read which choice leaves you with more money over the period.",
  ],
  limits: [
    "Loan outstanding: 1,00,000 to 10,00,00,000.",
    "Loan interest rate: 4% to 20%; years left: 1 to 30.",
    "Spare money: 10,000 to 5,00,00,000.",
    "Expected investment return: 0% to 20% a year.",
  ],
  faqs: [
    {
      question: "What does the calculator compare?",
      answer: "It compares the interest saved by paying the spare money off the loan with the growth of the same money if invested.",
    },
    {
      question: "Why does the loan rate matter?",
      answer: "Prepaying saves interest at the loan rate, so a higher loan rate makes prepayment more attractive.",
    },
    {
      question: "Is the investment return guaranteed?",
      answer: "No. The investment side uses the return you enter, which may differ in practice.",
    },
    {
      question: "Does the result account for tax on investment gains?",
      answer: "No. Gains are shown before any tax, and the interest saved is before any tax relief.",
    },
    {
      question: "Why does the answer depend on the years left?",
      answer: "A longer remaining term gives the investment more years to grow, and the loan more years to cost interest.",
    },
    {
      question: "Does the calculator advise which to choose?",
      answer: "No. It shows the two numbers you enter, and the choice depends on your own situation.",
    },
    {
      question: "Can I use this with a home loan and a personal loan?",
      answer: "Yes, as long as you enter that loan's outstanding amount, rate and years left.",
    },
  ],
  related: [
    { path: "/loan-emi-calculator", label: "Loan EMI Calculator" },
    { path: "/mortgage-calculator", label: "Mortgage Calculator" },
    { path: "/sip-calculator", label: "SIP Calculator" },
  ],
};

export default guide;
