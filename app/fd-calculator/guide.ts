import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "FD Calculator",
  path: "/fd-calculator",
  howToHeading: "How to calculate fixed deposit maturity",
  steps: [
    "Enter the amount you deposit once, up to 100 crore.",
    "Enter the interest rate the bank offers for your tenure.",
    "Choose the tenure in years and months.",
    "Read the maturity value and the interest earned.",
  ],
  limits: [
    "Deposit: up to 100 crore.",
    "Interest rate: 0% to 100% a year, in steps of 0.25%.",
    "Tenure: years and months.",
    "Interest is compounded quarterly.",
  ],
  faqs: [
    {
      question: "How is FD interest compounded?",
      answer: "Quarterly. The yearly rate is divided by four, and the deposit compounds four times a year for the tenure in years.",
    },
    {
      question: "Does the calculator deduct TDS or tax?",
      answer: "No. The maturity value is before any tax on the interest.",
    },
    {
      question: "Why does the tenure include months?",
      answer: "Years and months are both counted, so a deposit of 2 years and 6 months is worked out exactly.",
    },
    {
      question: "Which rate should I enter?",
      answer: "Enter the rate the bank gives for the tenure you choose. The calculator uses that one rate for the whole term.",
    },
    {
      question: "What if the rate is 0%?",
      answer: "The maturity value equals the amount deposited.",
    },
    {
      question: "Do special senior-citizen rates change the result?",
      answer: "Not by themselves. Enter the higher rate the bank offers for that category.",
    },
    {
      question: "Can I see the value year by year?",
      answer: "Yes. The chart and table follow the same quarterly compounding, year by year.",
    },
  ],
  related: [
    { path: "/rd-calculator", label: "RD Calculator" },
    { path: "/lumpsum-calculator", label: "Lumpsum Calculator" },
    { path: "/ppf-calculator", label: "PPF Calculator" },
  ],
};

export default guide;
