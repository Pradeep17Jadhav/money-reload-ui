import Link from "next/link";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import BeachAccessRoundedIcon from "@mui/icons-material/BeachAccessRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import HomeWorkRoundedIcon from "@mui/icons-material/HomeWorkRounded";
import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import FlagRoundedIcon from "@mui/icons-material/FlagRounded";
import TelegramIcon from "@mui/icons-material/Telegram";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import { CALCULATORS } from "@/constants/calculatorCatalog";
import QuickCalc from "./QuickCalc";
import HeroActions from "./HeroActions";

import styles from "./Home.module.css";

const TOOLS = [
  {
    href: "/loan-emi-calculator",
    title: "Loan EMI",
    text: "Solve for the EMI, the tenure or the interest rate. Add prepayments and edit the amortisation table month by month.",
    icon: CalculateRoundedIcon,
    size: "wide",
  },
  {
    href: "/sip-calculator",
    title: "SIP",
    text: "Monthly investing with annual step-ups and an opening lump sum.",
    icon: TrendingUpRoundedIcon,
    size: "tall",
  },
  {
    href: "/income-tax-calculator",
    title: "Income tax",
    text: "Old vs new regime, side by side.",
    icon: ReceiptLongRoundedIcon,
  },
  {
    href: "/fd-calculator",
    title: "Fixed deposit",
    text: "Maturity value and interest earned.",
    icon: AccountBalanceRoundedIcon,
  },
  {
    href: "/goal-planner",
    title: "Goal planner",
    text: "The SIP or lump sum that reaches a goal, after inflation.",
    icon: FlagRoundedIcon,
  },
  {
    href: "/retirement-calculator",
    title: "Retirement",
    text: "The corpus you need and the monthly saving that builds it.",
    icon: BeachAccessRoundedIcon,
  },
  {
    href: "/mortgage-calculator",
    title: "Mortgage",
    text: "Home loan repayments with prepayments.",
    icon: HomeWorkRoundedIcon,
  },
] as const;

const WORKSPACE_FEATURES = [
  { icon: ReceiptOutlinedIcon, title: "Expenses & income", text: "Every rupee in and out, by day, category and payment mode." },
  { icon: CalculateRoundedIcon, title: "Loans", text: "EMIs, outstanding balance and the interest still to pay." },
  { icon: ShowChartRoundedIcon, title: "Investments", text: "SIPs, FDs and RDs valued with the same maths as the calculators." },
  { icon: CreditCardRoundedIcon, title: "Cards", text: "Credit limits, bills due and what is still unpaid." },
  { icon: AutorenewRoundedIcon, title: "Recurring & subscriptions", text: "Upcoming dues before they surprise you." },
  { icon: FlagRoundedIcon, title: "Goals", text: "Targets, progress and how far there is to go." },
];

const STEPS = [
  { title: "Calculate", text: "Run the numbers on any loan, deposit or investment. No account needed." },
  { title: "Track", text: "Sign in to keep your real loans, expenses and investments in one place." },
  { title: "Decide", text: "See balances, dues and growth at a glance, and plan the next move." },
];

/** The v2 landing page: live calculator hero, tools bento, workspace showcase and steps. */
const HomePage = () => (
  <main className={styles.page}>
    <section className={styles.hero}>
      <div className={styles.heroText}>
        <span className={styles.badge}>
          <span className={styles.badgeDot} /> Free calculators · Private workspace
        </span>
        <h1 className={styles.heroTitle}>
          All things money.
          <br />
          Always <span className={styles.heroAccent}>Reloaded.</span>
        </h1>
        <p className={styles.heroLead}>
          Plan loans, savings, investments and taxes with calculators that show
          their working, then track the real thing in one calm workspace.
        </p>
        <HeroActions />
        <ul className={styles.trust}>
          {["No sign-up for calculators", "Works in your currency", "Built for phones too"].map(
            (item) => (
              <li key={item}>
                <CheckCircleRoundedIcon fontSize="small" aria-hidden="true" />
                {item}
              </li>
            ),
          )}
        </ul>
      </div>
      <div className={styles.heroVisual}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <QuickCalc />
      </div>
    </section>

    <section className={styles.stats} aria-label="MoneyReload in numbers">
      {[
        ["8", "calculators"],
        ["3", "ways to solve a loan"],
        ["0", "cost, forever"],
        ["1", "place for all your money"],
      ].map(([figure, label]) => (
        <div key={label} className={styles.stat}>
          <span className={styles.statFigure}>{figure}</span>
          <span className={styles.statLabel}>{label}</span>
        </div>
      ))}
    </section>

    <section className={styles.section}>
      <header className={styles.sectionHeader}>
        <span className="mr-eyebrow">Tools</span>
        <h2 className={styles.sectionTitle}>Smart financial tools, made simple</h2>
        <p className={styles.sectionLead}>
          Every calculator answers instantly as you type, explains the result and
          shows the year-by-year picture.
        </p>
      </header>
      <div className={styles.bento}>
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const size = "size" in tool ? tool.size : undefined;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className={`${styles.tile} ${size ? styles[size] : ""}`}
            >
              <span className={styles.tileIcon}>
                <Icon />
              </span>
              <span className={styles.tileTitle}>{tool.title}</span>
              <span className={styles.tileText}>{tool.text}</span>
              <ArrowOutwardRoundedIcon className={styles.tileArrow} aria-hidden="true" />
            </Link>
          );
        })}
        <Link href="/calculators" className={`${styles.tile} ${styles.tileAll}`}>
          <span className={styles.tileTitle}>
            See all {CALCULATORS.length} calculators
          </span>
          <ArrowOutwardRoundedIcon className={styles.tileArrow} aria-hidden="true" />
        </Link>
      </div>
    </section>

    <section className={styles.showcase}>
      <div className={styles.showcaseText}>
        <span className={`mr-eyebrow ${styles.eyebrowOnDark}`}>Your workspace</span>
        <h2 className={styles.showcaseTitle}>
          Your whole financial life, on one calm screen
        </h2>
        <p className={styles.showcaseLead}>
          Sign in and MoneyReload becomes a private ledger for your loans,
          spending, investments and cards, with a Telegram bot for adding entries
          on the go.
        </p>
        <ul className={styles.featureList}>
          {WORKSPACE_FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span className={styles.featureIcon}>
                <Icon fontSize="small" />
              </span>
              <span>
                <strong>{title}</strong>
                {text}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.mock} aria-hidden="true">
        <div className={styles.mockHero}>
          <span>Current balance</span>
          <strong>₹1,40,901</strong>
          <div className={styles.mockSplit}>
            <span>Income ₹1,50,000</span>
            <span>Spent ₹9,099</span>
          </div>
        </div>
        <div className={styles.mockGrid}>
          {[
            ["Monthly EMI", "₹55,702"],
            ["Invested", "₹27,00,000"],
            ["Goal progress", "53%"],
            ["Card dues", "₹0"],
          ].map(([label, value]) => (
            <div key={label} className={styles.mockTile}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <div className={styles.mockBars}>
          {[42, 68, 55, 80, 61, 92, 74, 58, 86, 70, 64, 96].map((h, i) => (
            <span key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className={styles.mockTelegram}>
          <TelegramIcon fontSize="small" /> “spent 450 on lunch” → added to Expenses
        </div>
      </div>
    </section>

    <section className={styles.section}>
      <header className={styles.sectionHeader}>
        <span className="mr-eyebrow">How it works</span>
        <h2 className={styles.sectionTitle}>From a quick sum to a clear plan</h2>
      </header>
      <ol className={styles.steps}>
        {STEPS.map((step, index) => (
          <li key={step.title} className={styles.step}>
            <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <p className={styles.stepText}>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>

    <section className={styles.cta}>
      <h2 className={styles.ctaTitle}>Start with a calculator. Stay for the clarity.</h2>
      <p className={styles.ctaLead}>
        Free to use, private by default, and made for everyday money decisions.
      </p>
      <HeroActions />
    </section>
  </main>
);

export default HomePage;
