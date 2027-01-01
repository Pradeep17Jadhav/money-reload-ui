import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "PPF Calculator",
  path: "/ppf-calculator",
  howToHeading: "How to work out PPF maturity and interest",
  steps: [
    "Enter the yearly deposit you plan to make.",
    "Enter the interest rate, which is set by the government and can change.",
    "Enter the duration in years, from 15 to 50.",
    "Read the maturity amount, the total deposited and the interest earned.",
  ],
  limits: [
    "Interest rate: 5% to 10% a year.",
    "Duration: 15 to 50 years.",
    "Yearly deposit: any amount you enter.",
  ],
  faqs: [
    {
      question: "Why is the minimum duration 15 years?",
      answer: "A PPF account runs for 15 years before it can mature, and the calculator starts at that term.",
    },
    {
      question: "Can I change the interest rate?",
      answer: "Yes. Enter the rate in force for the period you are modelling, because it can change during the account's life.",
    },
    {
      question: "Does the calculator check the yearly deposit limit?",
      answer: "No. It works with the amount you enter, so check the current limit separately.",
    },
    {
      question: "When is interest added?",
      answer: "The calculator compounds interest each year on the yearly deposits and the balance.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The maturity shown is before any tax.",
    },
    {
      question: "What if I stop depositing?",
      answer: "This calculator assumes a deposit every year for the whole duration, so it does not model gaps.",
    },
    {
      question: "Can I use it for a child's account?",
      answer: "Use the Sukanya Samriddhi Calculator for a girl child account, which has its own rules.",
    },
  ],
  related: [
    { path: "/sukanya-samriddhi-calculator", label: "Sukanya Samriddhi Calculator" },
    { path: "/epf-calculator", label: "EPF Calculator" },
    { path: "/nps-calculator", label: "NPS Calculator" },
  ],
};

export default guide;
