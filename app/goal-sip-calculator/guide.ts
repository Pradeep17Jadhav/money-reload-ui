import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Goal SIP Calculator",
  path: "/goal-sip-calculator",
  howToHeading: "How to plan a monthly SIP for a goal",
  steps: [
    "Enter the amount you need, in today's money.",
    "Enter the years until the goal and the yearly return you expect.",
    "Tick Adjust for inflation and enter a yearly inflation rate if the goal must cover rising prices.",
    "Read the monthly SIP the calculator says you need to reach the target.",
  ],
  limits: [
    "Target: 10,000 to 5,00,00,000 (50 million).",
    "Years to the goal: 1 to 40.",
    "Expected return: 1% to 20% a year.",
    "Inflation: 0% to 15% a year, used only when Adjust for inflation is ticked.",
  ],
  faqs: [
    {
      question: "Is the target in today's money or future money?",
      answer: "You enter it in today's money. Ticking Adjust for inflation lets the yearly inflation rate raise it to the money you will need on the goal date.",
    },
    {
      question: "Is the return guaranteed?",
      answer: "No. The monthly amount is worked out from the return you enter, so a lower real return means a higher monthly SIP.",
    },
    {
      question: "What happens to the monthly amount if I give myself more years?",
      answer: "It falls, because the same target is reached through more monthly instalments, each compounding for longer.",
    },
    {
      question: "Does the calculator suggest a return to use?",
      answer: "No. It only uses the rate you enter, so try a few values to see how much the answer moves.",
    },
    {
      question: "Does the result deduct tax?",
      answer: "No. The monthly amount is before any tax on gains.",
    },
    {
      question: "Can I plan a single payment instead of monthly ones?",
      answer: "Use the Lumpsum Calculator for a one-time investment. This page only works out a monthly SIP.",
    },
    {
      question: "How far ahead can the goal be?",
      answer: "Up to 40 years. The years field stops there.",
    },
  ],
  related: [
    { path: "/sip-calculator", label: "SIP Calculator" },
    { path: "/lumpsum-calculator", label: "Lumpsum Calculator" },
    { path: "/retirement-calculator", label: "Retirement Calculator" },
  ],
};

export default guide;
