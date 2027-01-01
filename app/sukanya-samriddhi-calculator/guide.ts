import type { ToolGuideContent } from "@/components/Calculator/ToolGuide/types";

/** The guide under this calculator. Only this page loads it. */
const guide: ToolGuideContent = {
  name: "Sukanya Samriddhi Calculator",
  path: "/sukanya-samriddhi-calculator",
  howToHeading: "How to work out Sukanya Samriddhi maturity",
  steps: [
    "Enter the yearly deposit you plan to make into the account.",
    "Enter the daughter's age when the account is opened.",
    "Enter the interest rate in force for the account.",
    "Read the maturity amount and the total deposited.",
  ],
  limits: [
    "Interest rate: 6% to 10% a year.",
    "Daughter's age at opening: 0 and older; the calculator flags an age above the scheme's limit.",
    "Yearly deposit: any amount you enter.",
  ],
  faqs: [
    {
      question: "Who can the account be opened for?",
      answer: "The calculator models an account opened for a girl child. The age field is the daughter's age at opening.",
    },
    {
      question: "Does the age change the maturity amount?",
      answer: "No. The age sets the maturity age the calculator shows, which is 21 years after the account is opened. The amount depends on the deposits and the rate.",
    },
    {
      question: "Can I change the interest rate?",
      answer: "Yes. Enter the rate in force for the period you want to model, because it is revised from time to time.",
    },
    {
      question: "Does the result include tax?",
      answer: "No. The maturity shown is before any tax on the interest, which this calculator does not work out.",
    },
    {
      question: "For how long are deposits made?",
      answer: "Deposits are made for 15 years, and the account then runs on to maturity 21 years after it was opened.",
    },
    {
      question: "How is the interest computed?",
      answer: "The calculator compounds interest each year on the balance, including the deposits already made.",
    },
    {
      question: "Is this the same as the PPF calculator?",
      answer: "No. The Sukanya Samriddhi account has its own rate and term, so use this page for it.",
    },
  ],
  related: [
    { path: "/ppf-calculator", label: "PPF Calculator" },
    { path: "/fd-calculator", label: "FD Calculator" },
    { path: "/rd-calculator", label: "RD Calculator" },
  ],
};

export default guide;
