import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Lumpsum Calculator",
  path: "/lumpsum-calculator",
  howToHeading: "How to calculate the return on a lumpsum investment",
  steps: [
    "Enter the amount you invest once, up to 100 crore.",
    "Enter the expected yearly return. The calculator compounds it monthly.",
    "Choose the tenure in years and months.",
    "Read the maturity value and the gain, or the year-by-year table.",
  ],
  limits: [
    "Amount: up to 100 crore.",
    "Expected return: 0% to 100% a year, in steps of 0.25%.",
    "Tenure: years and months.",
    "Growth is compounded monthly.",
  ],
  faqs: [
    {
      question: "How is the maturity value worked out?",
      answer: "The amount is compounded at the yearly rate divided into twelve monthly periods, for the whole tenure. The formula is A = P(1 + r/12)^(12t).",
    },
    {
      question: "Why is the lumpsum compounded monthly when an FD is quarterly?",
      answer: "That is how each calculator is set up. The lumpsum page quotes monthly compounding and the FD page quotes quarterly.",
    },
    {
      question: "What happens at a 0% return?",
      answer: "The maturity value equals the amount invested, because nothing grows.",
    },
    {
      question: "Is the return guaranteed?",
      answer: "No. The maturity value is only as good as the return you enter, and market returns change.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The maturity value is before any tax on the gain.",
    },
    {
      question: "How is this different from a SIP?",
      answer: "A lumpsum is one amount invested at the start. A SIP adds a fixed amount every month, so use the SIP Calculator for that.",
    },
    {
      question: "Can I see the value at the end of each year?",
      answer: "Yes. The chart and table show the value at each year end, from the same monthly compounding.",
    },
  ],
  related: [
    { path: "/sip-calculator", label: "SIP Calculator" },
    { path: "/goal-sip-calculator", label: "Goal SIP Calculator" },
    { path: "/cagr-calculator", label: "CAGR Calculator" },
  ],
};

export default guide;
