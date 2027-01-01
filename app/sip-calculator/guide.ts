import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under the SIP calculator. Only this page loads it. */
const sipGuide: ToolGuideContent = {
  name: "SIP Calculator",
  path: "/sip-calculator",
  howToHeading: "How to calculate SIP returns",
  steps: [
    "Enter the monthly amount you plan to invest. The calculator keeps it at or below ₹10,00,000.",
    "Enter the expected yearly return. It is turned into the equivalent monthly rate, (1 + yearly rate)^(1/12) − 1.",
    "Choose the tenure in years, months and days. A day counts as 1/30.4375 of a month.",
    "Optionally enter a yearly step-up percentage and any amount already invested at the start.",
  ],
  limits: [
    "Monthly amount: up to ₹10,00,000. Initial amount: up to ₹100 crore.",
    "Tenure: years, months and days, all counted in one total of months.",
    "Return: 0% is allowed. The maturity value is then everything you pay in.",
    "Amounts are before tax and before inflation. The calculator deducts neither.",
  ],
  faqs: [
    {
      question: "Does the step-up apply in the first year?",
      answer:
        "No. The first twelve instalments use the monthly amount you entered. The step-up raises the instalment after each twelfth month.",
    },
    {
      question: "Is the return guaranteed?",
      answer:
        "No. The calculator applies the rate you enter to every month, so the maturity value is an estimate. Actual returns on a SIP change from year to year.",
    },
    {
      question: "How is the maturity value worked out?",
      answer:
        "Each instalment grows at the monthly rate from the month it is paid to the end of the tenure. Any initial amount grows for the whole tenure.",
    },
    {
      question: "What is the difference between invested amount and maturity value?",
      answer:
        "The invested amount is every instalment you pay, including each step-up, plus the initial amount. The maturity value is that total after growth, so the difference is the growth.",
    },
    {
      question: "What does the calculator show when the return is 0%?",
      answer:
        "It shows the total paid in as the maturity value, because nothing grows at a zero rate. The monthly rate is not divided by zero.",
    },
    {
      question: "Why does the tenure ask for days?",
      answer:
        "So that a tenure of, say, 4 years and 100 days is counted exactly. Days are turned into months by dividing by 30.4375, the average month length.",
    },
    {
      question: "What does the step-up percentage change?",
      answer:
        "It changes the monthly instalment, not the rate. The instalment rises by that percentage at each twelfth month, and the rest of the tenure uses the raised amount.",
    },
  ],
  related: [
    { path: "/lumpsum-calculator", label: "Lumpsum Calculator" },
    { path: "/goal-sip-calculator", label: "Goal SIP Calculator" },
    { path: "/swp-calculator", label: "SWP Calculator" },
  ],
};

export default sipGuide;
