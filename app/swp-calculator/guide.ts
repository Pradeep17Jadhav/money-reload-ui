import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "SWP Calculator",
  path: "/swp-calculator",
  howToHeading: "How to plan a monthly withdrawal from investments",
  steps: [
    "Enter the total investment you will withdraw from.",
    "Enter the monthly amount you want to withdraw.",
    "Enter the expected yearly return and the number of years to withdraw for.",
    "Enter a yearly increase in the withdrawal if you want it to rise each year, then read the balance left at the end.",
  ],
  limits: [
    "Total investment: 10,000 to 10,00,00,000 (100 million).",
    "Monthly withdrawal: 500 to 10,00,000.",
    "Expected return: 0% to 20% a year.",
    "Time period: 1 to 40 years; yearly increase: 0% to 15%.",
  ],
  faqs: [
    {
      question: "What does the calculator show?",
      answer: "It shows how the invested amount is drawn down month by month, and what is left at the end of the period.",
    },
    {
      question: "What happens when the return is 0%?",
      answer: "The balance only falls by the withdrawals, so the result is the total investment less everything withdrawn.",
    },
    {
      question: "Why does the yearly increase matter?",
      answer: "Each year the monthly withdrawal rises by that percentage, so the same corpus lasts for a shorter time.",
    },
    {
      question: "Can the balance run out before the period ends?",
      answer: "Yes. If the withdrawals outpace the return, the balance reaches zero before the last year.",
    },
    {
      question: "Is the return guaranteed?",
      answer: "No. The withdrawals are calculated at the return you enter, and real returns vary.",
    },
    {
      question: "Does the result deduct tax on the withdrawals?",
      answer: "No. The balance shown is before any tax.",
    },
    {
      question: "Does a withdrawal change the return assumed?",
      answer: "No. Each month uses the same return, so only the amounts you take out change the balance.",
    },
  ],
  related: [
    { path: "/retirement-calculator", label: "Retirement Calculator" },
    { path: "/lumpsum-calculator", label: "Lumpsum Calculator" },
    { path: "/sip-calculator", label: "SIP Calculator" },
  ],
};

export default guide;
