import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "EPF Calculator",
  path: "/epf-calculator",
  howToHeading: "How to estimate your EPF balance at retirement",
  steps: [
    "Enter your monthly basic pay and dearness allowance.",
    "Enter your current age, your retirement age and the yearly salary increase you expect.",
    "Enter your contribution percentage and the EPF interest rate.",
    "Enter your current EPF balance, then read the projected balance at retirement.",
  ],
  limits: [
    "Monthly basic and DA: 5,000 to 10,00,000.",
    "Current age: 18 to 57; retirement age: 40 to 60.",
    "Contribution: 12% to 100% of basic; EPF interest rate: 5% to 10%.",
    "Current balance: 0 to 5,00,00,000.",
  ],
  faqs: [
    {
      question: "Does the calculator include the employer's share?",
      answer: "The contribution percentage is the share you enter. Check your own payslip for the split between your share and the employer's.",
    },
    {
      question: "Why does the salary increase matter?",
      answer: "Each year the basic pay rises by that percentage, so the later contributions are larger.",
    },
    {
      question: "Is the EPF interest rate fixed?",
      answer: "No. The rate is declared each year, so enter the rate you expect.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The balance shown is before any tax on withdrawal.",
    },
    {
      question: "What is the current balance field for?",
      answer: "It is the balance you already hold, which grows with the interest on it.",
    },
    {
      question: "Why is the age limit 57 for the current age?",
      answer: "The current age field stops at 57, because the calculator models contributions until a retirement age of at most 60.",
    },
    {
      question: "Does the calculator handle a job change?",
      answer: "No. It assumes one continuous contribution pattern, so a break in service is not modelled.",
    },
  ],
  related: [
    { path: "/ppf-calculator", label: "PPF Calculator" },
    { path: "/nps-calculator", label: "NPS Calculator" },
    { path: "/gratuity-calculator", label: "Gratuity Calculator" },
  ],
};

export default guide;
