import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "RD Calculator",
  path: "/rd-calculator",
  howToHeading: "How to calculate recurring deposit maturity",
  steps: [
    "Enter the amount you deposit every month, up to 10 lakh.",
    "Enter the interest rate the bank offers for your tenure.",
    "Choose the tenure in years and months.",
    "Read the maturity value and the interest earned.",
  ],
  limits: [
    "Monthly deposit: up to 10 lakh.",
    "Interest rate: 0% to 100% a year, in steps of 0.25%.",
    "Tenure: years and months.",
    "Interest is compounded quarterly and paid at maturity.",
  ],
  faqs: [
    {
      question: "How is each monthly deposit treated?",
      answer: "Each deposit earns interest only for the months left after it is made, with quarterly compounding.",
    },
    {
      question: "Why does a later deposit earn less?",
      answer: "It has fewer months to grow before the deposit matures.",
    },
    {
      question: "Is the interest paid every month?",
      answer: "No. The interest is added to the balance and paid at maturity.",
    },
    {
      question: "Does the result include tax on the interest?",
      answer: "No. The maturity value is before any tax.",
    },
    {
      question: "What if the rate is 0%?",
      answer: "The maturity value equals the total of the monthly deposits.",
    },
    {
      question: "Does the calculator allow for a missed deposit?",
      answer: "No. Every month is assumed to be deposited in full, so late or missed instalments are not modelled.",
    },
    {
      question: "Can I see the value year by year?",
      answer: "Yes. The chart and table show the balance at each year end.",
    },
  ],
  related: [
    { path: "/fd-calculator", label: "FD Calculator" },
    { path: "/sip-calculator", label: "SIP Calculator" },
    { path: "/ppf-calculator", label: "PPF Calculator" },
  ],
};

export default guide;
