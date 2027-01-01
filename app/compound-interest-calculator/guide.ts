import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Compound Interest Calculator",
  path: "/compound-interest-calculator",
  howToHeading: "How to calculate compound interest",
  steps: [
    "Enter the principal amount you start with.",
    "Enter the yearly interest rate.",
    "Enter the time period in years.",
    "Choose how often the interest is compounded, then read the final amount and the interest earned.",
  ],
  limits: [
    "Principal: 1,000 to 10,00,00,000.",
    "Interest rate: 0% to 30% a year.",
    "Time period: 1 to 50 years.",
  ],
  faqs: [
    {
      question: "What is compounding?",
      answer: "Interest is added to the balance, and the next period's interest is earned on the larger balance.",
    },
    {
      question: "Does compounding more often always help?",
      answer: "It helps a little. Monthly compounding adds slightly more than yearly at the same rate.",
    },
    {
      question: "What does the compounding frequency change?",
      answer: "It sets how many times a year the interest is added to the balance, which changes the final amount.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The interest shown is before any tax.",
    },
    {
      question: "Is a 0% rate allowed?",
      answer: "Yes. At 0% the final amount equals the principal.",
    },
    {
      question: "How is this different from a SIP?",
      answer: "This page takes one amount at the start. A SIP adds a fixed amount every month, so use the SIP Calculator for that.",
    },
    {
      question: "Can I enter a fractional year?",
      answer: "The field works in whole years, so enter the nearest year.",
    },
  ],
  related: [
    { path: "/cagr-calculator", label: "CAGR Calculator" },
    { path: "/inflation-calculator", label: "Inflation Calculator" },
    { path: "/lumpsum-calculator", label: "Lumpsum Calculator" },
  ],
};

export default guide;
