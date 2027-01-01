import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Credit Card Payoff Calculator",
  path: "/credit-card-payoff-calculator",
  howToHeading: "How to work out how long a credit card balance takes to clear",
  steps: [
    "Enter the outstanding balance on the card.",
    "Enter the yearly interest rate the card charges.",
    "Enter the monthly payment you plan to make.",
    "Read the months needed to clear the balance and the interest you would pay.",
  ],
  limits: [
    "Outstanding balance: 1,000 to 50,00,000.",
    "Interest rate: 0% to 60% a year.",
    "Monthly payment: 500 to 10,00,000.",
  ],
  faqs: [
    {
      question: "Why does the payoff take so long at a high rate?",
      answer: "Interest is charged on the balance each month, so part of every payment goes to interest before it reduces the balance.",
    },
    {
      question: "What happens if the monthly payment is too low?",
      answer: "If the payment does not cover the month's interest, the balance does not fall, and the calculator cannot clear it.",
    },
    {
      question: "Does the result include late fees?",
      answer: "No. Only the interest and the payments you enter are counted.",
    },
    {
      question: "Does a new purchase change the answer?",
      answer: "No. The calculator takes one balance and repays it, so add new spending to the balance first if you want to see that.",
    },
    {
      question: "Is the interest rate the card's monthly rate?",
      answer: "No. Enter the yearly rate, and the calculator converts it to a monthly rate.",
    },
    {
      question: "How much do I save by paying more each month?",
      answer: "A higher payment clears the balance sooner, so the total interest falls. Try a few payments to compare.",
    },
    {
      question: "Does the calculator change my card's minimum due?",
      answer: "No. It does not read your statement, so enter the payment you intend to make.",
    },
  ],
  related: [
    { path: "/personal-loan-calculator", label: "Personal Loan EMI Calculator" },
    { path: "/loan-emi-calculator", label: "Loan EMI Calculator" },
    { path: "/compound-interest-calculator", label: "Compound Interest Calculator" },
  ],
};

export default guide;
