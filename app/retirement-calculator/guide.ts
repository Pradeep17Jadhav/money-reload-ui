import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Retirement Calculator",
  path: "/retirement-calculator",
  howToHeading: "How to work out how much corpus you need to retire",
  steps: [
    "Enter your current age and the age you plan to retire at.",
    "Enter your monthly expenses today, the age you plan to live until, and the inflation rate.",
    "Enter the returns you expect before and after retirement, and the savings you already have.",
    "Read the corpus needed at retirement and how it compares with your savings.",
  ],
  limits: [
    "Current age: 18 to 70.",
    "Retirement age: 35 to 75.",
    "Plan until age: 60 to 100.",
    "Monthly expenses today: 5,000 to 20,00,000; inflation 0% to 12% a year.",
  ],
  faqs: [
    {
      question: "How does inflation affect the answer?",
      answer: "Expenses rise each year at the inflation rate, so the corpus must be larger than today's expenses suggest.",
    },
    {
      question: "Why are there two return rates?",
      answer: "Savings usually earn a different return before retirement, when they are invested for growth, than after it, when they are drawn down.",
    },
    {
      question: "What does the plan-until age do?",
      answer: "It sets how many years the corpus must last after retirement.",
    },
    {
      question: "Does the result include pension or other income?",
      answer: "No. Enter only the savings you have, and check any pension or annuity separately.",
    },
    {
      question: "Is the return guaranteed?",
      answer: "No. The answer depends on the returns you enter, which may not be reached.",
    },
    {
      question: "Does the result deduct tax?",
      answer: "No. The corpus is before any tax on withdrawals or gains.",
    },
    {
      question: "What if my retirement age is close to the current age?",
      answer: "The calculator needs at least a few years of saving, so a near retirement shows a large monthly need.",
    },
  ],
  related: [
    { path: "/goal-sip-calculator", label: "Goal SIP Calculator" },
    { path: "/nps-calculator", label: "NPS Calculator" },
    { path: "/epf-calculator", label: "EPF Calculator" },
  ],
};

export default guide;
