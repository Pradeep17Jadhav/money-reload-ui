import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "NPS Calculator",
  path: "/nps-calculator",
  howToHeading: "How to estimate your NPS pension and lump sum",
  steps: [
    "Enter the monthly contribution you plan to make.",
    "Enter your current age and the age you plan to exit at.",
    "Enter the expected yearly return on the investment.",
    "Set the share used for an annuity and the annuity rate, then read the lump sum and the monthly pension.",
  ],
  limits: [
    "Monthly contribution: 500 to 5,00,000.",
    "Current age: 18 to 69; exit age: 60 to 75.",
    "Expected return: 5% to 14% a year.",
    "Annuity share: 40% to 100%; annuity rate: 3% to 10% a year.",
  ],
  faqs: [
    {
      question: "What is the lump sum?",
      answer: "It is the part of the corpus you take as a single payment at exit, which is the corpus less the share used for an annuity.",
    },
    {
      question: "What does the annuity share do?",
      answer: "It sets the part of the corpus used to buy a pension. A larger share gives a higher monthly pension and a smaller lump sum.",
    },
    {
      question: "Why can't I enter the full annuity share at age 60?",
      answer: "The calculator takes the share from 40% up, which is the least a subscriber must use for an annuity.",
    },
    {
      question: "Is the return guaranteed?",
      answer: "No. The corpus grows at the return you enter, and the pension depends on the annuity rate.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The lump sum and pension are shown before any tax.",
    },
    {
      question: "How is the monthly pension worked out?",
      answer: "The annuity share of the corpus is converted to a monthly amount at the annuity rate you enter.",
    },
    {
      question: "Can I exit before the age I enter?",
      answer: "The result is for the exit age you set. Change it to see the figure at another age.",
    },
  ],
  related: [
    { path: "/epf-calculator", label: "EPF Calculator" },
    { path: "/retirement-calculator", label: "Retirement Calculator" },
    { path: "/ppf-calculator", label: "PPF Calculator" },
  ],
};

export default guide;
