import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "HRA Calculator",
  path: "/hra-calculator",
  howToHeading: "How to work out your HRA tax exemption",
  steps: [
    "Enter your yearly basic salary and dearness allowance.",
    "Enter the HRA you receive in the year, and the rent you pay in the year.",
    "Tick if you live in a metro city.",
    "Read the exempt HRA, which is the lowest of the three limits the calculator compares.",
  ],
  limits: [
    "Basic salary and DA: up to 5,00,00,000 and 2,00,00,000 a year.",
    "HRA received: up to 2,00,00,000 a year.",
    "Rent paid: up to 2,00,00,000 a year.",
  ],
  faqs: [
    {
      question: "What is the exempt HRA?",
      answer: "The exemption is the smallest of the HRA received, the rent paid above 10% of basic and DA, and a share of basic and DA that depends on the city.",
    },
    {
      question: "Why does the metro box matter?",
      answer: "A metro city gives a higher share of basic and DA as the limit. Tick it only if the home is in a metro city the rule covers.",
    },
    {
      question: "Do I need to pay rent to a family member?",
      answer: "The calculator takes the rent you enter. Check the rules for rent paid to a relative before you claim it.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The figure is the exempt part of HRA only, not the tax you will pay.",
    },
    {
      question: "What if I pay less rent than 10% of basic?",
      answer: "The rent-based limit becomes zero, so the exempt amount is lower.",
    },
    {
      question: "Does the calculator use monthly or yearly figures?",
      answer: "Yearly. Multiply monthly amounts by 12 before you enter them.",
    },
    {
      question: "Is the HRA received the full allowance?",
      answer: "Enter the HRA amount shown on your salary slip for the year.",
    },
  ],
  related: [
    { path: "/income-tax-calculator", label: "Income Tax Calculator" },
    { path: "/gratuity-calculator", label: "Gratuity Calculator" },
    { path: "/rent-vs-buy-calculator", label: "Rent vs Buy Calculator" },
  ],
};

export default guide;
