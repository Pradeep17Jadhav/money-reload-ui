import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Rent vs Buy Calculator",
  path: "/rent-vs-buy-calculator",
  howToHeading: "How to decide whether to rent or buy a house",
  steps: [
    "Enter the home price, the down payment and the home loan rate and tenure.",
    "Enter the monthly rent for a similar home and how fast it is expected to rise each year.",
    "Enter the expected home price growth and the return you expect on investments.",
    "Enter the years you plan to stay, then read which option leaves you with more wealth.",
  ],
  limits: [
    "Home price: 5,00,000 to 20,00,00,000.",
    "Down payment: 10% to 100%; loan rate: 4% to 15%; tenure: 5 to 30 years.",
    "Monthly rent: 2,000 to 10,00,000; yearly rent increase: 0% to 15%.",
    "Home price growth 0% to 15%; investment return 0% to 18%; years to stay 1 to 30.",
  ],
  faqs: [
    {
      question: "What does the calculator compare?",
      answer: "It compares the net wealth from buying, with the home's value at the end, against the money kept from renting and investing the difference.",
    },
    {
      question: "Why does the investment return matter?",
      answer: "Money not spent on a down payment or EMI can be invested. A higher return favours renting.",
    },
    {
      question: "Why does the rent increase matter?",
      answer: "Rent rises each year at the rate you enter, which raises the cost of renting over the stay.",
    },
    {
      question: "Does the result include stamp duty and registration?",
      answer: "No. Transaction costs are not part of the figures you enter.",
    },
    {
      question: "What happens if I stay only a few years?",
      answer: "Buying costs are spread over fewer years, so short stays usually favour renting. Change the years to see the point where buying pulls ahead.",
    },
    {
      question: "Does the result deduct tax?",
      answer: "No. The figures are before any tax on the sale of a house or on investment gains.",
    },
    {
      question: "Is the home price growth a forecast?",
      answer: "No. It is a rate you enter to test, and house prices can fall as well as rise.",
    },
  ],
  related: [
    { path: "/mortgage-calculator", label: "Mortgage Calculator" },
    { path: "/loan-eligibility-calculator", label: "Home Loan Eligibility Calculator" },
    { path: "/prepay-vs-invest-calculator", label: "Prepay vs Invest Calculator" },
  ],
};

export default guide;
