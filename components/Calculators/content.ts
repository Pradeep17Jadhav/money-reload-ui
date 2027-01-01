import type { FAQ } from "@/types/ConfigTypes";

export type LearnBlock = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type CalculatorContent = {
  id: string;
  path: string;
  title: string;
  subtitle: string;
  highlights: string[];
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  learn: LearnBlock[];
  faqs: FAQ[];
};

const list: CalculatorContent[] = [
  {
    id: "goal-sip",
    path: "/goal-sip-calculator",
    title: "Goal Planner",
    subtitle:
      "Work backwards from a target to the SIP or lump sum that reaches it",
    highlights: [
      "Inflation-adjusted target",
      "Monthly SIP needed",
      "Lump sum option",
    ],
    metaTitle: "Goal SIP Calculator: Monthly SIP for a Target | MoneyReload",
    metaDescription:
      "Find the monthly SIP or one-time investment you need to reach a financial goal, adjusted for inflation.",
    keywords:
      "goal sip calculator, reverse sip calculator, target amount sip, goal based investing, sip needed",
    learn: [
      {
        heading: "How goal planning works",
        paragraphs: [
          "Start with what the goal costs today, such as a child's education or a home down payment. Inflation makes it cost more by the time you need it, so the calculator first grows the target by your inflation rate for every year until the goal.",
          "It then solves for the monthly SIP that grows to exactly that amount at your expected return, and for the single amount you could invest today instead.",
        ],
      },
      {
        heading: "Choosing the numbers",
        paragraphs: [
          "Use a conservative return for goals that are less than five years away, where equity can swing sharply. For long goals, equity mutual funds have historically returned more than inflation, but past returns are not a promise.",
        ],
        bullets: [
          "Short goals (under 3 years): debt funds or deposits, 6% to 7%",
          "Medium goals (3 to 7 years): hybrid funds, 8% to 10%",
          "Long goals (over 7 years): equity funds, 10% to 12%",
        ],
      },
    ],
    faqs: [
      {
        question: "Why does the target grow?",
        answer:
          "Prices rise every year. A goal that costs ₹25 lakh today will cost about ₹45 lakh in 10 years at 6% inflation, so you have to save for the later figure.",
      },
      {
        question: "Is a lump sum better than a SIP?",
        answer:
          "A lump sum invested today needs less money in total because it compounds for longer, but a SIP spreads your investment over time and suits a monthly salary.",
      },
      {
        question: "What if I cannot afford the SIP?",
        answer:
          "Push the goal date out, lower the target, or start smaller and step the SIP up every year as your income grows.",
      },
    ],
  },
  {
    id: "swp",
    path: "/swp-calculator",
    title: "SWP Calculator",
    subtitle: "See how long a corpus lasts with a fixed monthly withdrawal",
    highlights: [
      "Rising withdrawals",
      "Month the money runs out",
      "Year-by-year balance",
    ],
    metaTitle:
      "SWP Calculator: Monthly Withdrawal Plan | MoneyReload",
    metaDescription:
      "Calculate how long your investment lasts with monthly withdrawals, and the balance left, with an optional yearly increase.",
    keywords:
      "swp calculator, systematic withdrawal plan, monthly income from mutual fund, retirement withdrawal",
    learn: [
      {
        heading: "What is an SWP?",
        paragraphs: [
          "A systematic withdrawal plan takes a fixed amount out of a mutual fund every month while the rest stays invested. It turns a corpus into a regular income, often in retirement.",
          "Each month the remaining balance earns returns and then the withdrawal is paid out. If the withdrawals are more than the returns, the corpus slowly shrinks.",
        ],
      },
      {
        heading: "A sustainable withdrawal",
        paragraphs: [
          "A common rule of thumb is to withdraw about 4% to 6% of the corpus a year and raise it with inflation. Withdrawing more can run the money out within your lifetime, which this calculator shows as the month the balance hits zero.",
        ],
      },
    ],
    faqs: [
      {
        question: "How are SWP withdrawals taxed?",
        answer:
          "Each withdrawal redeems units, and only the gain on those units is taxed as capital gains, so an SWP is usually more tax-efficient than interest income.",
      },
      {
        question: "Should I increase my withdrawal every year?",
        answer:
          "If the SWP is your living income, yes: prices rise, so a flat withdrawal buys less every year. Raising it by the inflation rate keeps your lifestyle steady.",
      },
      {
        question: "What return should I assume?",
        answer:
          "Use a conservative figure, such as 7% to 8% for a balanced or hybrid fund. Market falls early in an SWP hurt more than later ones.",
      },
    ],
  },
  {
    id: "cagr",
    path: "/cagr-calculator",
    title: "CAGR Calculator",
    subtitle: "The steady yearly growth rate between two values",
    highlights: [
      "Compound annual growth rate",
      "Absolute return",
      "Growth path",
    ],
    metaTitle: "CAGR Calculator: Compound Annual Growth Rate | MoneyReload",
    metaDescription:
      "Calculate the compound annual growth rate (CAGR) and absolute return of any investment from its start value, end value and duration.",
    keywords:
      "cagr calculator, compound annual growth rate, investment return calculator, annualised return",
    learn: [
      {
        heading: "What is CAGR?",
        paragraphs: [
          "CAGR is the rate at which an investment would have grown if it had grown at the same rate every year. It smooths out the ups and downs into one comparable number.",
          "The formula is (final value ÷ initial value) raised to (1 ÷ years), minus one.",
        ],
      },
      {
        heading: "CAGR versus absolute return",
        paragraphs: [
          "Absolute return is the total gain as a percentage of what you put in, ignoring time. A 100% gain over 10 years is far less impressive than over 3 years, and CAGR shows that: about 7.2% against 26% a year.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I use CAGR for SIPs?",
        answer:
          "Not directly. CAGR assumes one investment at the start. For many investments at different times, XIRR is the right measure.",
      },
      {
        question: "What is a good CAGR?",
        answer:
          "Compare it with inflation and with a safe alternative. A CAGR above inflation grows your buying power; above a fixed deposit's rate, it rewards the risk you took.",
      },
    ],
  },
  {
    id: "ppf",
    path: "/ppf-calculator",
    title: "PPF Calculator",
    subtitle: "Public Provident Fund maturity, interest and yearly balance",
    highlights: [
      "7.1% current rate",
      "15 years plus extensions",
      "Tax-free maturity",
    ],
    metaTitle:
      "PPF Calculator: Maturity Amount and Interest | MoneyReload",
    metaDescription:
      "Calculate your PPF maturity amount and interest at the current 7.1% rate, including 5-year extensions, with a year-by-year schedule.",
    keywords:
      "ppf calculator, public provident fund calculator, ppf maturity, ppf interest rate 2026, ppf extension",
    learn: [
      {
        heading: "How PPF works",
        paragraphs: [
          "The Public Provident Fund is a government-backed savings scheme with a 15-year lock-in. You can deposit between ₹500 and ₹1.5 lakh each financial year, and interest is compounded yearly.",
          "The government sets the rate every quarter. For October to December 2026 it is 7.1% a year.",
        ],
      },
      {
        heading: "Getting the most from PPF",
        paragraphs: [
          "Interest for a month is calculated on the lowest balance between the 5th and the end of the month, so deposit before the 5th of April to earn interest on the full year's deposit. This calculator assumes deposits at the start of each year.",
        ],
        bullets: [
          "Extend in blocks of 5 years after maturity, with or without new deposits",
          "Partial withdrawals are allowed from the 7th year",
          "Loans against PPF are allowed from the 3rd to the 6th year",
        ],
      },
    ],
    faqs: [
      {
        question: "Is PPF interest taxable?",
        answer:
          "No. PPF is exempt-exempt-exempt: deposits qualify for Section 80C under the old regime, and both the interest and the maturity amount are tax-free.",
      },
      {
        question: "Can I deposit more than ₹1.5 lakh a year?",
        answer:
          "No. Anything above ₹1.5 lakh in a financial year earns no interest and does not qualify for the deduction.",
      },
      {
        question: "What happens after 15 years?",
        answer:
          "You can close the account and take the money, or extend it in blocks of 5 years, with or without fresh deposits.",
      },
    ],
  },
  {
    id: "ssy",
    path: "/sukanya-samriddhi-calculator",
    title: "Sukanya Samriddhi Calculator",
    subtitle: "Maturity value of an SSY account for your daughter",
    highlights: [
      "8.2% current rate",
      "15 years of deposits",
      "Matures at 21 years",
    ],
    metaTitle: "Sukanya Samriddhi Calculator: SSY Maturity | MoneyReload",
    metaDescription:
      "Calculate the maturity value of a Sukanya Samriddhi Yojana account at the current 8.2% rate, with yearly deposits for 15 years.",
    keywords:
      "sukanya samriddhi calculator, ssy calculator, ssy maturity, girl child savings scheme, sukanya interest rate",
    learn: [
      {
        heading: "How SSY works",
        paragraphs: [
          "Sukanya Samriddhi Yojana is a government savings scheme for a girl child. A parent can open it before she turns 10 and deposit ₹250 to ₹1.5 lakh a year for 15 years from opening.",
          "The account matures 21 years after it is opened. Interest keeps compounding for the last six years even though no deposits are made. The rate for October to December 2026 is 8.2%.",
        ],
      },
      {
        heading: "Withdrawals and tax",
        paragraphs: [
          "Up to 50% of the balance can be withdrawn for her education once she turns 18. Like PPF, SSY is fully tax-free, and deposits qualify for Section 80C under the old regime.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many SSY accounts can I open?",
        answer:
          "One per girl child, and at most two per family, with an exception for twins or triplets.",
      },
      {
        question: "What if I miss a year's deposit?",
        answer:
          "The account becomes inactive. You can revive it by paying the minimum ₹250 for each missed year plus a ₹50 penalty per year.",
      },
      {
        question: "Can the account be closed early?",
        answer:
          "Yes, on her marriage after she turns 18, or in cases of severe illness or the account holder's death.",
      },
    ],
  },
  {
    id: "retirement",
    path: "/retirement-calculator",
    title: "Retirement Planner",
    subtitle: "The corpus you need, and the monthly saving that gets you there",
    highlights: [
      "Inflation-adjusted expenses",
      "Corpus needed",
      "SIP to close the gap",
    ],
    metaTitle: "Retirement Calculator: Corpus You Need | MoneyReload",
    metaDescription:
      "Plan your retirement: find the corpus you need for your expenses after inflation and the monthly SIP to build it.",
    keywords:
      "retirement calculator, retirement corpus calculator, fire calculator, how much to retire, retirement planning india",
    learn: [
      {
        heading: "How the corpus is worked out",
        paragraphs: [
          "Your monthly expenses today are grown by inflation until you retire. From then on they keep rising each year, and the corpus has to pay them every month until the age you plan for, while the rest stays invested at your post-retirement return.",
          "The calculator finds the amount that runs out exactly at that age. Your existing savings grow until retirement and cover part of it; the monthly SIP covers the rest.",
        ],
      },
      {
        heading: "Assumptions that matter most",
        paragraphs: [
          "Inflation and how long you plan for have the biggest effect. Plan to at least 85; people are living longer, and running out of money late in life is the worst outcome.",
        ],
        bullets: [
          "Expenses: include rent or upkeep, health insurance and travel",
          "Post-retirement return: keep it modest, most retirees hold safer assets",
          "Review the plan every few years as your income and costs change",
        ],
      },
    ],
    faqs: [
      {
        question: "What is a safe withdrawal rate?",
        answer:
          "Many planners use 3% to 4% of the corpus in the first year, rising with inflation. This calculator works the other way: it sizes the corpus for your actual expenses.",
      },
      {
        question: "Does it include EPF and NPS?",
        answer:
          "Add their current balances to your savings. Their future contributions also count towards the monthly saving it suggests.",
      },
      {
        question: "What about healthcare costs?",
        answer:
          "Medical costs usually rise faster than general inflation. Add a buffer to your expenses or use a slightly higher inflation rate.",
      },
    ],
  },
  {
    id: "epf",
    path: "/epf-calculator",
    title: "EPF Calculator",
    subtitle: "Your Employees' Provident Fund balance at retirement",
    highlights: [
      "8.25% for FY 2025-26",
      "Employer share after EPS",
      "VPF top-ups",
    ],
    metaTitle: "EPF Calculator: Provident Fund Balance | MoneyReload",
    metaDescription:
      "Estimate your EPF corpus at retirement with salary increases, employer contribution after EPS and the 8.25% EPF interest rate.",
    keywords:
      "epf calculator, pf calculator, provident fund calculator, epf interest rate, vpf calculator",
    learn: [
      {
        heading: "How EPF contributions work",
        paragraphs: [
          "You contribute 12% of your basic pay plus dearness allowance every month. Your employer also contributes 12%, but 8.33% of pay up to ₹25,000 (at most ₹2,083 a month) goes to the Employees' Pension Scheme, and only the rest reaches your EPF.",
          "Interest is calculated monthly on the running balance and credited once a year. The rate for FY 2025-26 is 8.25%.",
        ],
      },
      {
        heading: "Voluntary Provident Fund",
        paragraphs: [
          "You can contribute more than 12% as VPF. It earns the same rate, but your employer does not match it. Interest on your own contributions above ₹2.5 lakh a year is taxable.",
        ],
      },
    ],
    faqs: [
      {
        question: "When can I withdraw my EPF?",
        answer:
          "At 58, or after two months of unemployment. Partial withdrawals are allowed for a home, medical treatment, education or marriage.",
      },
      {
        question: "Is the EPF balance taxable?",
        answer:
          "No, if you have five years of continuous service. Earlier withdrawals can be taxed.",
      },
      {
        question: "Does the EPS share earn interest?",
        answer:
          "No. EPS pays a pension based on your pensionable salary and service, which is why it is left out of this balance.",
      },
    ],
  },
  {
    id: "nps",
    path: "/nps-calculator",
    title: "NPS Calculator",
    subtitle: "National Pension System corpus, lump sum and monthly pension",
    highlights: ["Annuity split", "Monthly pension", "Corpus by age"],
    metaTitle: "NPS Calculator: Pension and Lump Sum | MoneyReload",
    metaDescription:
      "Estimate your NPS corpus, the tax-free lump sum and the monthly pension from the annuity, by contribution and age.",
    keywords:
      "nps calculator, national pension system calculator, nps pension, nps annuity, nps returns",
    learn: [
      {
        heading: "How NPS pays out",
        paragraphs: [
          "You contribute regularly until you exit at 60 or later. At exit, at least 40% of the corpus must buy an annuity that pays you a pension for life, and up to 60% can be taken as a tax-free lump sum.",
          "The monthly pension depends on the annuity rate you get when you buy it, which is usually between 5% and 7% a year.",
        ],
      },
      {
        heading: "Returns and choice",
        paragraphs: [
          "You choose how much goes into equity, corporate bonds and government bonds, either yourself or with an age-based mix. Long-term equity-heavy mixes have returned about 9% to 12% a year historically.",
        ],
      },
    ],
    faqs: [
      {
        question: "What tax benefits does NPS give?",
        answer:
          "Under the old regime, up to ₹1.5 lakh under 80C and an extra ₹50,000 under 80CCD(1B). Employer contributions are deductible under both regimes within limits.",
      },
      {
        question: "Is the pension taxable?",
        answer:
          "Yes. The annuity income is added to your income and taxed at your slab rate. The lump sum of up to 60% is tax-free.",
      },
      {
        question: "Can I take all of it as a lump sum?",
        answer:
          "Only if the total corpus is small (currently up to ₹5 lakh). Otherwise at least 40% must buy an annuity.",
      },
    ],
  },
  {
    id: "gratuity",
    path: "/gratuity-calculator",
    title: "Gratuity Calculator",
    subtitle: "The gratuity due when you leave a job",
    highlights: [
      "Gratuity Act formula",
      "Rounding of service",
      "Tax-free limit",
    ],
    metaTitle: "Gratuity Calculator: Amount by Salary | MoneyReload",
    metaDescription:
      "Calculate your gratuity from your last basic salary and years of service, under or outside the Payment of Gratuity Act.",
    keywords:
      "gratuity calculator, gratuity formula, gratuity tax exemption, payment of gratuity act",
    learn: [
      {
        heading: "The gratuity formula",
        paragraphs: [
          "Under the Payment of Gratuity Act, gratuity is 15 days of your last drawn salary for each year of service, with a month taken as 26 working days: 15 × salary × years ÷ 26. Salary means basic pay plus dearness allowance.",
          "A final part-year of six months or more counts as a full year. Employers outside the Act use 30 days a month and count only completed years.",
        ],
      },
      {
        heading: "Eligibility and tax",
        paragraphs: [
          "You normally need five years of continuous service, though it is paid earlier on death or disability. For private-sector employees, gratuity up to ₹20 lakh in a lifetime is tax-free.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does notice period count as service?",
        answer:
          "Yes. Service is counted until your last working day, including the notice period.",
      },
      {
        question: "Can an employer pay more than the formula?",
        answer:
          "Yes. The Act sets a minimum. Any amount above the tax-free limit is taxable.",
      },
    ],
  },
  {
    id: "loan-eligibility",
    path: "/loan-eligibility-calculator",
    title: "Loan Eligibility Calculator",
    subtitle: "How much a lender is likely to lend on your income",
    highlights: [
      "Income-based limit",
      "Existing EMIs counted",
      "Any loan tenure",
    ],
    metaTitle: "Home Loan Eligibility Calculator | MoneyReload",
    metaDescription:
      "Estimate the loan amount you are eligible for from your income, existing EMIs, interest rate and tenure.",
    keywords:
      "loan eligibility calculator, home loan eligibility, how much loan can i get, foir calculator",
    learn: [
      {
        heading: "How lenders size a loan",
        paragraphs: [
          "Lenders limit all your EMIs together to a share of your monthly income, called the FOIR (fixed obligations to income ratio). It is usually 40% to 60%. Subtract the EMIs you already pay and the rest is the most a new EMI can be.",
          "The loan amount is the sum whose EMI, at your rate and tenure, equals that maximum EMI.",
        ],
      },
      {
        heading: "Ways to borrow more",
        paragraphs: [
          "A longer tenure, a co-applicant's income, or closing small loans first all raise the amount. A strong credit score can get you a lower rate, which also raises it.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is this the amount the bank will approve?",
        answer:
          "It is an estimate of the income limit. Banks also cap a home loan at 75% to 90% of the property's value and look at your credit score, age and job.",
      },
      {
        question: "Should I borrow the maximum?",
        answer:
          "Not necessarily. An EMI near the limit leaves little room for emergencies. Many planners keep all EMIs under about 35% of take-home pay.",
      },
    ],
  },
  {
    id: "prepay-vs-invest",
    path: "/prepay-vs-invest-calculator",
    title: "Prepay or Invest Calculator",
    subtitle: "Put spare money into your loan, or invest it instead",
    highlights: ["Interest saved", "Months saved", "Wealth on both paths"],
    metaTitle: "Prepay Loan or Invest Calculator | MoneyReload",
    metaDescription:
      "Compare prepaying your home loan with investing the same money, and see which leaves you wealthier by the loan's end date.",
    keywords:
      "prepay home loan or invest, home loan prepayment vs sip, part payment calculator, loan prepayment benefit",
    learn: [
      {
        heading: "How the comparison works",
        paragraphs: [
          "Both paths pay the same EMI. If you prepay, the loan ends early and the EMI you no longer owe is invested every month until the original end date. If you invest, the spare money is invested on day one and the loan runs its full course.",
          "Whichever path holds more money at the original end date is the better one.",
        ],
      },
      {
        heading: "Beyond the numbers",
        paragraphs: [
          "Prepaying earns exactly your loan rate, with no risk. Investing can earn more, but it can also earn less in a bad decade. Being debt-free sooner also has value that no spreadsheet captures.",
        ],
      },
    ],
    faqs: [
      {
        question: "Should I reduce the EMI or the tenure when prepaying?",
        answer:
          "Reducing the tenure saves far more interest. This calculator keeps the EMI and shortens the loan.",
      },
      {
        question: "Are there prepayment charges?",
        answer:
          "Banks cannot charge them on floating-rate home loans to individuals. Fixed-rate loans may carry a fee.",
      },
    ],
  },
  {
    id: "credit-card-payoff",
    path: "/credit-card-payoff-calculator",
    title: "Credit Card Payoff Calculator",
    subtitle: "How long a card balance takes to clear, and what it costs",
    highlights: ["Months to debt-free", "Total interest", "Balance over time"],
    metaTitle: "Credit Card Payoff Calculator: Months | MoneyReload",
    metaDescription:
      "See how many months it takes to pay off a credit card balance at a fixed monthly payment, and the total interest you pay.",
    keywords:
      "credit card payoff calculator, credit card interest calculator, debt payoff calculator, credit card debt",
    learn: [
      {
        heading: "Why card debt is expensive",
        paragraphs: [
          "Card balances that are not paid in full are charged interest every month, often around 3.5% a month in India, which is about 42% a year. Paying only the minimum due mostly covers interest, so the balance barely falls.",
          "This calculator charges a month's interest on the balance and then takes your payment off, until nothing is left.",
        ],
      },
      {
        heading: "Clearing it faster",
        paragraphs: [
          "Every extra rupee you pay goes straight to the balance. Moving the debt to a personal loan or a balance transfer at a lower rate can save a large share of the interest.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does paying the minimum due avoid interest?",
        answer:
          "No. It only avoids the late fee. Interest is charged on the whole unpaid balance, often from the date of each purchase.",
      },
      {
        question: "Will new spending change the result?",
        answer:
          "Yes. This assumes no new purchases on the card while you pay it off.",
      },
    ],
  },
  {
    id: "rent-vs-buy",
    path: "/rent-vs-buy-calculator",
    title: "Rent vs Buy Calculator",
    subtitle:
      "Is buying a home better than renting and investing the difference",
    highlights: ["Wealth on both paths", "Rent increases", "Home price growth"],
    metaTitle: "Rent vs Buy Calculator: Should You Buy? | MoneyReload",
    metaDescription:
      "Compare buying a home with a loan against renting and investing the difference, and see which builds more wealth over your stay.",
    keywords:
      "rent vs buy calculator, should i buy or rent, buy house or rent india, home buying calculator",
    learn: [
      {
        heading: "How the two paths compare",
        paragraphs: [
          "Buying: you pay the down payment and the EMI, and you own a home that grows in value. Your wealth is the home's value minus the loan still owed.",
          "Renting: you invest the down payment instead, and every month you invest the difference between the EMI and your rent. Your wealth is the value of those investments.",
        ],
      },
      {
        heading: "What tips the balance",
        paragraphs: [
          "Low rent compared with the home's price favours renting. Fast price growth and a long stay favour buying. Many Indian cities have rental yields of 2% to 3%, well below home loan rates, which is why renting often wins on paper.",
        ],
      },
    ],
    faqs: [
      {
        question: "What costs are left out?",
        answer:
          "Stamp duty and registration (often 6% to 8%), brokerage, maintenance, property tax and home loan tax benefits. Add them to the price for a closer comparison.",
      },
      {
        question: "Is owning still worth it if renting wins?",
        answer:
          "Maybe. Security, freedom to renovate and not having to move are real benefits. This shows only the money side.",
      },
    ],
  },
  {
    id: "hra",
    path: "/hra-calculator",
    title: "HRA Exemption Calculator",
    subtitle: "The tax-free part of your house rent allowance",
    highlights: ["Least of three rule", "Metro and non-metro", "Old regime"],
    metaTitle: "HRA Calculator: Rent Allowance Exemption | MoneyReload",
    metaDescription:
      "Calculate how much of your HRA is exempt from tax from your basic salary, HRA received, rent paid and city.",
    keywords:
      "hra calculator, hra exemption calculator, house rent allowance, hra tax exemption",
    learn: [
      {
        heading: "The HRA exemption rule",
        paragraphs: [
          "If you live in rented accommodation and receive HRA, part of it is exempt from tax under the old regime. The exempt amount is the least of three figures: the HRA you actually received, the rent you paid minus 10% of salary, and 50% of salary in a metro city or 40% elsewhere.",
          "Salary here means basic pay plus the dearness allowance that counts for retirement benefits.",
        ],
      },
      {
        heading: "Claiming it",
        paragraphs: [
          "Give your employer rent receipts. If your rent is over ₹1 lakh a year, you also need your landlord's PAN. You can pay rent to your parents and claim HRA, if they own the home and declare the rent as income.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I claim HRA under the new regime?",
        answer: "No. The new regime does not allow the HRA exemption.",
      },
      {
        question: "I don't get HRA. Can I still save tax on rent?",
        answer:
          "Under the old regime, Section 80GG allows a deduction for rent if you receive no HRA, subject to its own limits.",
      },
    ],
  },
  {
    id: "gst",
    path: "/gst-calculator",
    title: "GST Calculator",
    subtitle: "Add GST to a price, or remove it from a tax-inclusive one",
    highlights: [
      "5%, 18% and 40% slabs",
      "CGST and SGST split",
      "Inclusive or exclusive",
    ],
    metaTitle: "GST Calculator: Add or Remove GST | MoneyReload",
    metaDescription:
      "Add GST to a price or back it out of an inclusive price, with the CGST and SGST split, at any rate.",
    keywords:
      "gst calculator, gst inclusive calculator, reverse gst calculator, cgst sgst calculator, gst 2026",
    learn: [
      {
        heading: "How GST is calculated",
        paragraphs: [
          "To add GST, multiply the price by the rate: ₹1,000 at 18% has ₹180 of GST, so the price with GST is ₹1,180.",
          "To remove GST from an inclusive price, divide by one plus the rate: ₹1,180 ÷ 1.18 = ₹1,000, so the GST in it is ₹180.",
        ],
      },
      {
        heading: "The current slabs",
        paragraphs: [
          "Since 22 September 2025, most goods and services fall into two main slabs, 5% and 18%, with 40% for a small set of luxury and sin goods. Some essentials are exempt, and gold has its own 3% rate.",
        ],
      },
    ],
    faqs: [
      {
        question: "What are CGST, SGST and IGST?",
        answer:
          "A sale within a state is taxed half as central GST and half as state GST. A sale between states is taxed as integrated GST at the full rate.",
      },
      {
        question: "Can I claim back the GST I pay?",
        answer:
          "Registered businesses can claim input tax credit on GST paid for business purchases. Individuals cannot.",
      },
    ],
  },
  {
    id: "compound-interest",
    path: "/compound-interest-calculator",
    title: "Compound Interest Calculator",
    subtitle: "Interest on interest, at any compounding frequency",
    highlights: [
      "Yearly to monthly compounding",
      "Simple interest compared",
      "Effective rate",
    ],
    metaTitle: "Compound Interest Calculator: Monthly | MoneyReload",
    metaDescription:
      "Calculate compound interest and maturity amount at yearly, half-yearly, quarterly or monthly compounding, compared with simple interest.",
    keywords:
      "compound interest calculator, simple interest calculator, quarterly compounding, effective annual rate",
    learn: [
      {
        heading: "Compound versus simple interest",
        paragraphs: [
          "Simple interest is paid only on the principal. Compound interest is also paid on the interest already earned, so the balance grows faster every year.",
          "The formula is principal × (1 + rate ÷ n) raised to (n × years), where n is the number of times interest is added each year.",
        ],
      },
      {
        heading: "Why frequency matters",
        paragraphs: [
          "The more often interest is compounded, the more you earn at the same headline rate. 12% compounded monthly is the same as 12.68% compounded yearly. That figure is the effective annual rate.",
        ],
      },
    ],
    faqs: [
      {
        question: "How do banks compound fixed deposits?",
        answer: "Most Indian banks compound FD interest quarterly.",
      },
      {
        question: "Does compounding work against borrowers?",
        answer:
          "Yes. Unpaid interest on loans and credit cards compounds too, which is why debts grow quickly when payments are missed.",
      },
    ],
  },
  {
    id: "inflation",
    path: "/inflation-calculator",
    title: "Inflation Calculator",
    subtitle: "What things will cost, and what your money will be worth",
    highlights: ["Future cost", "Buying power", "Year by year"],
    metaTitle: "Inflation Calculator: Future Value | MoneyReload",
    metaDescription:
      "See how inflation raises future costs and shrinks the buying power of today's money over any number of years.",
    keywords:
      "inflation calculator, future value calculator, purchasing power calculator, cost of living calculator",
    learn: [
      {
        heading: "How inflation compounds",
        paragraphs: [
          "Inflation is the yearly rise in prices. Like interest, it compounds: at 6% a year, prices double in about 12 years.",
          "This calculator shows both sides: what something that costs a given amount today will cost later, and how much today's money will be able to buy.",
        ],
      },
      {
        heading: "Beating inflation",
        paragraphs: [
          "Money kept in a savings account earning less than inflation loses buying power every year. For long-term goals, investments that have historically beaten inflation, such as equity, help keep your money's value.",
        ],
      },
    ],
    faqs: [
      {
        question: "What inflation rate should I use?",
        answer:
          "India's long-run consumer inflation has averaged about 5% to 6%. Education and healthcare costs have usually risen faster.",
      },
      {
        question: "What is the rule of 72?",
        answer:
          "Divide 72 by the inflation rate to estimate how many years it takes prices to double. At 6%, that is about 12 years.",
      },
    ],
  },
];

export const CALCULATOR_CONTENT: Record<string, CalculatorContent> =
  Object.fromEntries(list.map((entry) => [entry.id, entry]));
