import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "CAGR Calculator",
  path: "/cagr-calculator",
  howToHeading: "How to calculate the CAGR of an investment",
  steps: [
    "Enter the value at the start of the investment.",
    "Enter the value at the end.",
    "Enter the number of years between the two values.",
    "Read the compound annual growth rate the calculator works out.",
  ],
  limits: [
    "Initial value: 1,000 to 10,00,00,000.",
    "Final value: 0 to 50,00,00,000.",
    "Duration: 1 to 50 years.",
    "A final value of 0 gives a growth rate of -100%.",
  ],
  faqs: [
    {
      question: "What is CAGR?",
      answer: "It is the steady yearly rate that would take the start value to the end value over the period, with growth compounding each year.",
    },
    {
      question: "Why not use the simple average of yearly returns?",
      answer: "An average of yearly returns ignores compounding. CAGR gives the single rate that explains the whole change.",
    },
    {
      question: "What happens if the final value is lower than the start?",
      answer: "The growth rate is negative, and the calculator shows the yearly loss.",
    },
    {
      question: "Does CAGR include withdrawals or deposits made during the period?",
      answer: "No. It uses only the two values you enter, so add any money put in or taken out to the figures first.",
    },
    {
      question: "How many years can I enter?",
      answer: "The field takes whole years from 1 to 50, and stops there.",
    },
    {
      question: "Does the result include tax or fees?",
      answer: "No. Enter the values after any charges if you want the figure net of them.",
    },
    {
      question: "Can CAGR predict future growth?",
      answer: "No. It describes a past change. It does not say what will happen next.",
    },
  ],
  related: [
    { path: "/compound-interest-calculator", label: "Compound Interest Calculator" },
    { path: "/lumpsum-calculator", label: "Lumpsum Calculator" },
    { path: "/inflation-calculator", label: "Inflation Calculator" },
  ],
};

export default guide;
