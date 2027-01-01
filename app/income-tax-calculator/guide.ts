import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Income Tax Calculator",
  path: "/income-tax-calculator",
  howToHeading: "How to estimate your income tax for a financial year",
  steps: [
    "Choose the financial year. Each year has its own tax slabs.",
    "Enter your annual income in whole rupees, or import a year of salary.",
    "Turn on the standard deduction if you are salaried, and add any other income.",
    "Read the total tax and the slab-by-slab breakdown.",
  ],
  limits: [
    "The tax regime is set by the year you pick, so it cannot be changed on its own.",
    "Income is entered in whole rupees.",
    "Additional income is added on its own line, and is not folded into the salary.",
    "The result is an estimate from the slabs on this page, not a return or advice.",
  ],
  faqs: [
    {
      question: "Which tax regime does this calculator use?",
      answer: "The regime shown is the one for the year you pick, and each year in this calculator uses one regime.",
    },
    {
      question: "What is the standard deduction?",
      answer: "A fixed amount taken off a salary before tax. Turn it on if you are salaried, and leave it off otherwise.",
    },
    {
      question: "Can I import my salary instead of typing it?",
      answer: "Yes. Import a year of salary from the salary page, and the calculator takes its income and sets the standard deduction.",
    },
    {
      question: "Does the total include cess and surcharge?",
      answer: "The summary shows how surcharge and cess are applied to the tax, so check the breakdown to see each part.",
    },
    {
      question: "What is additional income?",
      answer: "Any income beyond your salary, such as interest or rent. It is listed separately, so you can see what it adds to the tax.",
    },
    {
      question: "Can I save a calculation and come back to it?",
      answer: "Yes. Saved calculations keep the year, regime and income, and you can open one again from the list.",
    },
    {
      question: "Is this tax advice?",
      answer: "No. It is an estimate from the slabs on this page. It does not cover every deduction or exemption, so check with a tax professional before you file.",
    },
  ],
  related: [
    { path: "/hra-calculator", label: "HRA Calculator" },
    { path: "/epf-calculator", label: "EPF Calculator" },
    { path: "/nps-calculator", label: "NPS Calculator" },
  ],
};

export default guide;
