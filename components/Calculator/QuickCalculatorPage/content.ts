import type { FAQ } from "@/types/ConfigTypes";
import type { CalculatorId } from "../QuickCalculator/definitions";

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** A formula, shown in a code-style block. */
  formula?: string;
};

export type QuickPageContent = {
  path: string;
  title: string;
  subtitle: string;
  highlights: string[];
  meta: { title: string; description: string; keywords: string };
  guide: GuideSection[];
  faqs: FAQ[];
};

/** The words around each quick calculator: page heading, search metadata, guide and FAQs. */
export const QUICK_PAGES: Record<CalculatorId, QuickPageContent> = {
  swp: {
    path: "/swp-calculator",
    title: "SWP Calculator",
    subtitle: "See how long your money lasts with a monthly withdrawal",
    highlights: ["Yearly increase", "Runs-out warning", "Year-by-year balance"],
    meta: {
      title: "SWP Calculator - Systematic Withdrawal Plan Returns & Balance",
      description:
        "Plan a systematic withdrawal from your mutual fund corpus. See the balance each year, total withdrawals and whether the money lasts.",
      keywords: "swp calculator, systematic withdrawal plan, swp mutual fund, monthly income from corpus",
    },
    guide: [
      {
        heading: "What is a systematic withdrawal plan?",
        paragraphs: [
          "A systematic withdrawal plan (SWP) takes a fixed amount out of a mutual fund every month while the rest stays invested. It turns a corpus into a regular income, typically in retirement.",
          "Each withdrawal redeems units at that day's price, so whatever is left keeps earning returns.",
        ],
      },
      {
        heading: "How the calculator works",
        bullets: [
          "The withdrawal is taken at the start of each month.",
          "The balance then grows at the expected return, compounded monthly.",
          "With a yearly increase, the withdrawal rises once a year to keep pace with inflation.",
          "If the balance reaches zero, the calculator tells you when.",
        ],
      },
      {
        heading: "Making a corpus last",
        paragraphs: [
          "A withdrawal of about 4–5% of the corpus a year usually lasts for decades at equity-like returns. Larger withdrawals, or a high yearly increase, eat into the principal.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is SWP better than a fixed deposit for monthly income?",
        answer:
          "An SWP from a debt or hybrid fund can be more tax efficient than FD interest, because only the gain in each redemption is taxed. Returns are not guaranteed, though.",
      },
      {
        question: "How is an SWP taxed?",
        answer:
          "Each withdrawal is a redemption. Only the capital gain part of it is taxed, at short- or long-term rates depending on how long the units were held.",
      },
      {
        question: "What withdrawal rate is safe?",
        answer:
          "Around 4% of the corpus a year is a common rule of thumb for a corpus that should last 30 years. Use the yearly increase to model rising expenses.",
      },
    ],
  },
  cagr: {
    path: "/cagr-calculator",
    title: "CAGR Calculator",
    subtitle: "Find the compound annual growth rate of any investment",
    highlights: ["Absolute return", "Money multiplied", "Smoothed growth chart"],
    meta: {
      title: "CAGR Calculator - Compound Annual Growth Rate",
      description:
        "Calculate the compound annual growth rate between a starting and an ending value, with absolute return and a smoothed growth chart.",
      keywords: "cagr calculator, compound annual growth rate, investment return calculator, annualised return",
    },
    guide: [
      {
        heading: "What is CAGR?",
        paragraphs: [
          "CAGR is the constant yearly rate at which an investment would have grown from its starting value to its ending value. It smooths out the ups and downs along the way into one comparable number.",
        ],
        formula: "CAGR = (Final value / Initial value)^(1 / years) − 1",
      },
      {
        heading: "CAGR vs absolute return",
        bullets: [
          "Absolute return is the total gain as a percentage, ignoring time.",
          "CAGR spreads that gain over the years, so investments held for different periods can be compared.",
          "For one-off investments CAGR is the right measure; for SIPs with many cash flows, use XIRR.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is a good CAGR?",
        answer:
          "It depends on the asset. Indian equities have returned roughly 11–13% CAGR over long periods; fixed deposits about 6–7%.",
      },
      {
        question: "Can CAGR be negative?",
        answer: "Yes. If the final value is below the initial value, CAGR is negative.",
      },
    ],
  },
  ppf: {
    path: "/ppf-calculator",
    title: "PPF Calculator",
    subtitle: "Public Provident Fund maturity value, interest and yearly balance",
    highlights: ["Current 7.1% rate", "5-year extensions", "Tax-free maturity"],
    meta: {
      title: "PPF Calculator - Public Provident Fund Maturity & Interest",
      description:
        "Calculate your PPF maturity value and interest for yearly deposits up to ₹1.5 lakh, with extensions beyond 15 years and a year-by-year table.",
      keywords: "ppf calculator, public provident fund calculator, ppf maturity, ppf interest rate, ppf extension",
    },
    guide: [
      {
        heading: "What is PPF?",
        paragraphs: [
          "The Public Provident Fund is a government-backed savings scheme with a 15-year lock-in. Deposits qualify for deduction under section 80C, and the interest and maturity are tax free (EEE).",
        ],
      },
      {
        heading: "How PPF interest is calculated",
        bullets: [
          "Interest is calculated monthly on the lowest balance between the 5th and the end of the month, and credited once a year.",
          "Depositing before the 5th of April earns interest for the whole year, which is what this calculator assumes.",
          "The rate is set by the government every quarter.",
        ],
        formula: "Balance at year end = (Opening balance + Deposit) × (1 + rate)",
      },
      {
        heading: "Extending after 15 years",
        paragraphs: [
          "At maturity you can extend the account in blocks of five years, with or without fresh deposits. Choose 20, 25 or 30 years above to see an extension with deposits.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the minimum and maximum PPF deposit?",
        answer: "₹500 a year minimum and ₹1.5 lakh a year maximum, in up to 12 instalments.",
      },
      {
        question: "Can I withdraw from PPF before 15 years?",
        answer:
          "Partial withdrawals are allowed from the seventh financial year, and loans between the third and sixth years.",
      },
      {
        question: "Is PPF interest taxable?",
        answer: "No. PPF interest and the maturity amount are fully tax free.",
      },
    ],
  },
  ssy: {
    path: "/sukanya-samriddhi-calculator",
    title: "Sukanya Samriddhi Calculator",
    subtitle: "SSY maturity value for your daughter's education and marriage",
    highlights: ["15 years of deposits", "Matures at 21 years", "Tax free"],
    meta: {
      title: "Sukanya Samriddhi Yojana Calculator - SSY Maturity Amount",
      description:
        "Calculate the Sukanya Samriddhi Yojana maturity amount for yearly deposits, with interest earned and a year-by-year balance.",
      keywords: "sukanya samriddhi calculator, ssy calculator, sukanya samriddhi yojana, girl child savings scheme",
    },
    guide: [
      {
        heading: "What is Sukanya Samriddhi Yojana?",
        paragraphs: [
          "Sukanya Samriddhi Yojana (SSY) is a government savings scheme for a girl child, opened by a parent or guardian before she turns 10. It offers one of the highest small-savings rates, with tax-free returns.",
        ],
      },
      {
        heading: "How the account runs",
        bullets: [
          "Deposits are made for 15 years from opening.",
          "The account matures 21 years after opening; the balance earns interest until then.",
          "Up to 50% can be withdrawn for higher education after she turns 18.",
          "Deposits qualify for section 80C; interest and maturity are tax free.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much can I deposit in SSY?",
        answer: "Between ₹250 and ₹1.5 lakh in a financial year.",
      },
      {
        question: "How many SSY accounts can a family open?",
        answer: "One per girl child, for up to two girls (three in the case of twins or triplets).",
      },
    ],
  },
  "compound-interest": {
    path: "/compound-interest-calculator",
    title: "Compound Interest Calculator",
    subtitle: "See how interest on interest grows your money",
    highlights: ["Any compounding frequency", "Effective annual rate", "Vs simple interest"],
    meta: {
      title: "Compound Interest Calculator - Yearly, Quarterly & Monthly Compounding",
      description:
        "Calculate compound interest with yearly, half-yearly, quarterly or monthly compounding, and compare it with simple interest.",
      keywords: "compound interest calculator, ci calculator, compounding calculator, effective annual rate",
    },
    guide: [
      {
        heading: "What is compound interest?",
        paragraphs: [
          "Compound interest is interest earned on both the principal and the interest already added to it. The longer the money stays and the more often interest is added, the faster it grows.",
        ],
        formula: "A = P × (1 + r / n)^(n × t)",
      },
      {
        heading: "Why the frequency matters",
        paragraphs: [
          "Interest added quarterly or monthly starts earning sooner than interest added once a year, so the effective annual rate is a little higher than the stated rate.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the difference between simple and compound interest?",
        answer:
          "Simple interest is paid only on the original principal; compound interest is also paid on interest already earned.",
      },
      {
        question: "How do banks compound fixed deposits in India?",
        answer: "Most banks compound FD interest quarterly.",
      },
    ],
  },
  "simple-interest": {
    path: "/simple-interest-calculator",
    title: "Simple Interest Calculator",
    subtitle: "Interest on the principal alone, year by year",
    highlights: ["Interest per year", "Total amount", "Vs compound interest"],
    meta: {
      title: "Simple Interest Calculator - SI Formula & Total Amount",
      description:
        "Calculate simple interest and the total amount for any principal, rate and period, and see the difference compounding would make.",
      keywords: "simple interest calculator, si calculator, simple interest formula",
    },
    guide: [
      {
        heading: "What is simple interest?",
        paragraphs: [
          "Simple interest is charged or earned only on the original principal. The interest is the same every year, so the total grows in a straight line.",
        ],
        formula: "SI = P × R × T / 100",
      },
      {
        heading: "Where it is used",
        bullets: [
          "Short-term personal loans between people",
          "Some car loans and consumer finance",
          "Interest paid out rather than reinvested, such as FD payout options",
        ],
      },
    ],
    faqs: [
      {
        question: "Is simple interest better for a borrower?",
        answer:
          "Yes. For the same rate and period, simple interest costs less than compound interest.",
      },
    ],
  },
  retirement: {
    path: "/retirement-calculator",
    title: "Retirement Planner",
    subtitle: "The corpus you need, and the monthly saving that builds it",
    highlights: ["Inflation-adjusted", "Lasts to life expectancy", "Monthly SIP needed"],
    meta: {
      title: "Retirement Calculator - Retirement Corpus & Monthly Savings Planner",
      description:
        "Find the retirement corpus you need for your lifestyle, adjusted for inflation, and the monthly SIP that gets you there.",
      keywords: "retirement calculator, retirement planner, retirement corpus calculator, fire calculator, pension planning",
    },
    guide: [
      {
        heading: "How much do you need to retire?",
        paragraphs: [
          "Your expenses will keep rising with inflation, both before and during retirement. The corpus has to pay those rising expenses every month until the end of your plan, while what is left keeps earning a modest return.",
        ],
      },
      {
        heading: "How this planner works",
        bullets: [
          "Today's monthly expenses are inflated to your retirement age.",
          "The corpus is the amount that pays that expense, rising with inflation every month, until the age you plan for.",
          "Savings you already have are grown at the pre-retirement return and reduce what you still need.",
          "The monthly SIP is what closes the remaining gap.",
        ],
      },
      {
        heading: "Making the plan easier",
        bullets: [
          "Start early: each year of delay raises the SIP sharply.",
          "Raise your SIP with your salary every year.",
          "Plan for a long life; running out of money is the bigger risk.",
        ],
      },
    ],
    faqs: [
      {
        question: "What inflation rate should I use?",
        answer: "6% is a reasonable long-run assumption for household expenses in India.",
      },
      {
        question: "Does this include EPF and NPS?",
        answer:
          "Add your existing EPF, NPS and other retirement savings to “Retirement savings so far”. Use the EPF and NPS calculators to project them.",
      },
    ],
  },
  epf: {
    path: "/epf-calculator",
    title: "EPF Calculator",
    subtitle: "Your provident fund balance at retirement",
    highlights: ["Salary growth", "Employer share", "Year-by-year interest"],
    meta: {
      title: "EPF Calculator - Employee Provident Fund Balance at Retirement",
      description:
        "Project your EPF balance at retirement from your basic salary, contributions, salary growth and the EPF interest rate.",
      keywords: "epf calculator, pf calculator, provident fund calculator, epf interest rate, epf maturity",
    },
    guide: [
      {
        heading: "How EPF contributions work",
        bullets: [
          "You contribute 12% of basic salary plus dearness allowance every month.",
          "Your employer also contributes 12%: 8.33% goes to the pension scheme (EPS) and 3.67% to your EPF.",
          "You can add more as Voluntary Provident Fund (VPF); it earns the same rate.",
        ],
      },
      {
        heading: "How interest is calculated",
        paragraphs: [
          "Interest is worked out monthly on the running balance and credited once a year at the rate the EPFO declares, currently 8.25%.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is EPF interest taxable?",
        answer:
          "Interest on your own contributions above ₹2.5 lakh a year (₹5 lakh without employer contribution) is taxable. The rest is tax free.",
      },
      {
        question: "When can I withdraw EPF?",
        answer:
          "In full at retirement at 58, or after two months of unemployment. Partial withdrawals are allowed for housing, education, marriage and medical needs.",
      },
    ],
  },
  nps: {
    path: "/nps-calculator",
    title: "NPS Calculator",
    subtitle: "National Pension System corpus, lump sum and monthly pension",
    highlights: ["Annuity split", "Monthly pension", "Contribution step-up"],
    meta: {
      title: "NPS Calculator - National Pension System Pension & Lump Sum",
      description:
        "Estimate your NPS corpus at 60, the tax-free lump sum and the monthly pension from the annuity.",
      keywords: "nps calculator, national pension system calculator, nps pension, nps annuity, nps returns",
    },
    guide: [
      {
        heading: "What is NPS?",
        paragraphs: [
          "The National Pension System is a market-linked retirement scheme regulated by PFRDA. You contribute until 60, choose how it is invested, and at retirement split the corpus between a lump sum and an annuity.",
        ],
      },
      {
        heading: "At 60",
        bullets: [
          "Part of the corpus can be withdrawn as a tax-free lump sum.",
          "The rest must buy an annuity, which pays a monthly pension for life. The minimum annuity share depends on your account type, so check the current PFRDA rule for yours.",
          "The pension is taxed as income.",
        ],
      },
      {
        heading: "Tax benefits",
        bullets: [
          "Up to ₹1.5 lakh under section 80CCD(1), within 80C.",
          "An extra ₹50,000 under section 80CCD(1B).",
          "Employer contributions under 80CCD(2).",
        ],
      },
    ],
    faqs: [
      {
        question: "What returns does NPS give?",
        answer:
          "It depends on the mix of equity, corporate bonds and government securities. Equity-heavy NPS schemes have returned around 10–12% a year over long periods.",
      },
      {
        question: "Can I withdraw from NPS before 60?",
        answer:
          "Partial withdrawals of up to 25% of your contributions are allowed after three years for specific needs.",
      },
    ],
  },
  goal: {
    path: "/goal-planner",
    title: "Goal Planner",
    subtitle: "How much to invest for a goal, monthly or all at once",
    highlights: ["Inflation-adjusted goal", "SIP or lump sum", "Existing savings counted"],
    meta: {
      title: "Goal Planner - SIP Needed for Your Financial Goal",
      description:
        "Plan for a goal such as education, a house or a car: see its future cost after inflation and the monthly SIP or lump sum needed.",
      keywords: "goal planner, goal based investment calculator, sip for goal, financial goal calculator",
    },
    guide: [
      {
        heading: "Plan in future money",
        paragraphs: [
          "A goal that costs ₹25 lakh today will cost much more by the time you need it. The planner first inflates the goal to its due date, then works out what to invest to get there.",
        ],
      },
      {
        heading: "SIP or lump sum",
        bullets: [
          "The monthly SIP is the instalment that, at the expected return, grows to the goal on time.",
          "The lump sum is what you could invest once, today, instead.",
          "Anything already saved is grown at the same return and reduces both.",
        ],
      },
    ],
    faqs: [
      {
        question: "What return should I assume?",
        answer:
          "Match it to the horizon: equity funds (10–12%) for goals more than seven years away, debt or hybrid funds (6–8%) for nearer goals.",
      },
    ],
  },
  inflation: {
    path: "/inflation-calculator",
    title: "Inflation Calculator",
    subtitle: "What things will cost, and what your money will be worth",
    highlights: ["Future cost", "Purchasing power", "Year-by-year table"],
    meta: {
      title: "Inflation Calculator - Future Cost & Purchasing Power",
      description:
        "See how inflation raises the cost of things over time and how much today's money will be worth in the future.",
      keywords: "inflation calculator, future value calculator, purchasing power calculator, cost of living",
    },
    guide: [
      {
        heading: "Why inflation matters",
        paragraphs: [
          "Inflation is the steady rise in prices. At 6% a year, prices double in about 12 years, so money that sits idle quietly loses value.",
        ],
        formula: "Future cost = Today's cost × (1 + inflation)^years",
      },
      {
        heading: "Beating inflation",
        bullets: [
          "Your savings need a return above inflation to grow in real terms.",
          "Plan long-term goals in future money: see the goal planner.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is India's inflation rate?",
        answer:
          "Consumer price inflation has averaged around 5–6% a year over the last decade, though individual costs such as education and healthcare often rise faster.",
      },
    ],
  },
  "credit-card-payoff": {
    path: "/credit-card-payoff-calculator",
    title: "Credit Card Payoff Calculator",
    subtitle: "How long a card balance takes to clear, and what it costs",
    highlights: ["Months to debt-free", "Total interest", "Minimum payment check"],
    meta: {
      title: "Credit Card Payoff Calculator - Months to Clear Your Balance",
      description:
        "Find out how many months a fixed payment takes to clear a credit card balance and how much interest you will pay.",
      keywords: "credit card payoff calculator, credit card interest calculator, debt payoff calculator",
    },
    guide: [
      {
        heading: "Why card debt is expensive",
        paragraphs: [
          "Cards charge interest of 3–3.75% a month on any unpaid balance, which is 36–45% a year. Once you carry a balance, new purchases usually lose their interest-free period too.",
        ],
      },
      {
        heading: "Getting out faster",
        bullets: [
          "Pay well above the minimum due: most of a minimum payment goes to interest.",
          "Stop spending on the card until it is cleared.",
          "Consider converting the balance into an EMI or moving it to a cheaper personal loan.",
        ],
      },
    ],
    faqs: [
      {
        question: "What happens if I pay only the minimum due?",
        answer:
          "You avoid a late fee, but interest keeps accruing on the rest and the balance can take years to clear.",
      },
    ],
  },
  hra: {
    path: "/hra-calculator",
    title: "HRA Exemption Calculator",
    subtitle: "How much of your house rent allowance is tax free",
    highlights: ["Section 10(13A)", "Metro and non-metro", "All three limits shown"],
    meta: {
      title: "HRA Calculator - House Rent Allowance Exemption",
      description:
        "Calculate the tax-exempt part of your HRA under section 10(13A), with the three limits and your taxable HRA.",
      keywords: "hra calculator, hra exemption calculator, house rent allowance, section 10(13a)",
    },
    guide: [
      {
        heading: "How the HRA exemption is worked out",
        paragraphs: ["The exempt amount is the least of these three:"],
        bullets: [
          "The HRA actually received",
          "Rent paid minus 10% of basic salary plus DA",
          "50% of basic plus DA in Delhi, Mumbai, Kolkata or Chennai; 40% elsewhere",
        ],
      },
      {
        heading: "Things to know",
        bullets: [
          "The exemption is only available under the old tax regime.",
          "Give your employer rent receipts; a landlord's PAN is needed if rent is above ₹1 lakh a year.",
          "Without HRA in your salary, you may claim rent under section 80GG instead.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I claim HRA if I live with my parents?",
        answer:
          "Yes, if you genuinely pay them rent and they declare it as income. Keep receipts and a rent agreement.",
      },
    ],
  },
  gratuity: {
    path: "/gratuity-calculator",
    title: "Gratuity Calculator",
    subtitle: "The gratuity due when you leave a job",
    highlights: ["Gratuity Act formula", "Tax-free limit", "Service rounding"],
    meta: {
      title: "Gratuity Calculator - Gratuity Amount & Tax",
      description:
        "Calculate your gratuity from last drawn salary and years of service, under the Payment of Gratuity Act or otherwise.",
      keywords: "gratuity calculator, gratuity formula, payment of gratuity act, gratuity tax exemption",
    },
    guide: [
      {
        heading: "Who gets gratuity",
        paragraphs: [
          "Gratuity is paid by an employer when you leave after at least five years of continuous service, or on retirement, death or disability. Under the labour codes, fixed-term employees qualify after one year.",
        ],
      },
      {
        heading: "The formula",
        bullets: [
          "Covered by the Act: last salary × 15 / 26 × years of service; more than six months counts as a full year.",
          "Not covered: last salary × 15 / 30 × completed years.",
          "Salary means basic pay plus dearness allowance.",
        ],
        formula: "Gratuity = Salary × 15 / 26 × Years",
      },
    ],
    faqs: [
      {
        question: "Is gratuity taxable?",
        answer:
          "For private-sector employees, gratuity up to ₹20 lakh in a lifetime is tax free. Government employees' gratuity is fully exempt.",
      },
    ],
  },
  gst: {
    path: "/gst-calculator",
    title: "GST Calculator",
    subtitle: "Add GST to a price or take it out of one",
    highlights: ["Inclusive or exclusive", "CGST and SGST split", "All GST slabs"],
    meta: {
      title: "GST Calculator - Add or Remove GST, CGST & SGST",
      description:
        "Add GST to a net price or remove it from a gross price at any GST rate, with the CGST and SGST split.",
      keywords: "gst calculator, gst inclusive calculator, reverse gst calculator, cgst sgst calculator",
    },
    guide: [
      {
        heading: "Adding and removing GST",
        bullets: [
          "Adding: Total = Net price × (1 + GST rate).",
          "Removing: Net price = Total / (1 + GST rate).",
        ],
      },
      {
        heading: "CGST, SGST and IGST",
        paragraphs: [
          "A sale within a state is taxed half as CGST (to the centre) and half as SGST (to the state). A sale between states is taxed as IGST at the full rate.",
        ],
      },
    ],
    faqs: [
      {
        question: "What are the GST rates in India?",
        answer:
          "Since September 2025 most goods and services fall in two slabs, 5% and 18%, with 40% for luxury and sin goods and some items exempt. Older invoices may show the earlier 12% and 28% slabs.",
      },
    ],
  },
};
