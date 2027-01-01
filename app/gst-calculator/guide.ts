import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "GST Calculator",
  path: "/gst-calculator",
  howToHeading: "How to add or remove GST from an amount",
  steps: [
    "Enter the amount.",
    "Choose whether the amount is before GST or already includes it.",
    "Enter the GST rate.",
    "Read the amount before GST, the GST itself and the total.",
  ],
  limits: [
    "Amount: 1 to 10,00,00,000.",
    "GST rate: 0% to 40%.",
  ],
  faqs: [
    {
      question: "What is the difference between adding and removing GST?",
      answer: "Adding GST takes a price before tax and finds the total. Removing GST takes a price that includes tax and finds the amount before it.",
    },
    {
      question: "Why does a 0% rate show no GST?",
      answer: "With a 0% rate the GST is zero, so the total equals the amount.",
    },
    {
      question: "Does the calculator check which rate applies to my goods?",
      answer: "No. Enter the rate that applies to your goods, because the calculator uses the rate you give.",
    },
    {
      question: "Is the result a tax invoice?",
      answer: "No. It is a calculation only, and an invoice must follow the rules for your business.",
    },
    {
      question: "Are there any cess or other charges included?",
      answer: "No. Only the GST rate you enter is applied.",
    },
    {
      question: "Can I enter a decimal rate?",
      answer: "Yes. The rate can be a decimal, for example 12.5%.",
    },
    {
      question: "Does the calculator split the GST into CGST and SGST?",
      answer: "No. It shows the total GST for the rate you enter.",
    },
  ],
  related: [
    { path: "/income-tax-calculator", label: "Income Tax Calculator" },
    { path: "/hra-calculator", label: "HRA Calculator" },
    { path: "/inflation-calculator", label: "Inflation Calculator" },
  ],
};

export default guide;
