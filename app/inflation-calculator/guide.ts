import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Inflation Calculator",
  path: "/inflation-calculator",
  howToHeading: "How to see what money will be worth in the future",
  steps: [
    "Enter the cost of something today.",
    "Enter the yearly inflation rate.",
    "Enter the number of years from now.",
    "Read the future cost and the value of today's money in that year.",
  ],
  limits: [
    "Cost today: 100 to 10,00,00,000.",
    "Inflation: 0% to 20% a year.",
    "Years from now: 1 to 50.",
  ],
  faqs: [
    {
      question: "What does the future cost show?",
      answer: "The price the same thing is expected to cost in that year, if prices rise at the inflation rate you enter.",
    },
    {
      question: "What is purchasing power?",
      answer: "The value of today's money in the future. It falls as prices rise, so the same amount buys less.",
    },
    {
      question: "Is inflation the same for every item?",
      answer: "No. The calculator applies one rate to everything, so enter a rate that suits the item.",
    },
    {
      question: "Why does a longer period matter?",
      answer: "Prices compound over the years, so the gap between today and the future widens.",
    },
    {
      question: "Is the inflation rate a forecast?",
      answer: "No. It is a rate you enter to test, and actual inflation varies from year to year.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The figures are before any tax.",
    },
    {
      question: "Can I use it for a salary or a goal?",
      answer: "Yes. Enter the amount in today's money to see what it will be worth, or the future cost of a goal.",
    },
  ],
  related: [
    { path: "/compound-interest-calculator", label: "Compound Interest Calculator" },
    { path: "/retirement-calculator", label: "Retirement Calculator" },
    { path: "/goal-sip-calculator", label: "Goal SIP Calculator" },
  ],
};

export default guide;
