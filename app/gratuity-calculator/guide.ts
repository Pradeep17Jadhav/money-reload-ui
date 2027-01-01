import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Gratuity Calculator",
  path: "/gratuity-calculator",
  howToHeading: "How to work out your gratuity amount",
  steps: [
    "Enter your last monthly basic pay and dearness allowance.",
    "Enter your full years of service.",
    "Enter any extra months of service, from 0 to 11.",
    "Tick the box if your employer is covered by the Gratuity Act, then read the gratuity.",
  ],
  limits: [
    "Last monthly basic and DA: 5,000 to 20,00,000.",
    "Years of service: 0 to 50.",
    "Extra months: 0 to 11.",
  ],
  faqs: [
    {
      question: "What does the covered-by-the-Act box do?",
      answer: "It sets whether the gratuity rules of the Payment of Gratuity Act apply to the employer. Tick it only if the employer is covered.",
    },
    {
      question: "Why are extra months a separate field?",
      answer: "Months beyond the full years are entered apart, so that each full year and the remaining months are counted on their own.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The gratuity is before any tax or exemption.",
    },
    {
      question: "Is the last salary or the average used?",
      answer: "The figure you enter is used as the last monthly basic and DA, so enter that value.",
    },
    {
      question: "Can I enter more than 11 extra months?",
      answer: "No. The field stops at 11, because a full year is entered in years of service.",
    },
    {
      question: "Does the calculator check the minimum service period?",
      answer: "No. Check the eligibility rule separately, because the calculator works out the amount for any service you enter.",
    },
    {
      question: "Does the employer's policy change the result?",
      answer: "The calculator uses only the values you enter, so it does not read an employer's scheme rules.",
    },
  ],
  related: [
    { path: "/epf-calculator", label: "EPF Calculator" },
    { path: "/hra-calculator", label: "HRA Calculator" },
    { path: "/income-tax-calculator", label: "Income Tax Calculator" },
  ],
};

export default guide;
