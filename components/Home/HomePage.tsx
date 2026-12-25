import BankFilledIcon from "uireload/icons/BankFilled";
import CalculatorFilledIcon from "uireload/icons/CalculatorFilled";
import CheckCircleFilledIcon from "uireload/icons/CheckCircleFilled";
import CreditCardFilledIcon from "uireload/icons/CreditCardFilled";
import EventRepeatFilledIcon from "uireload/icons/EventRepeatFilled";
import FlagFilledIcon from "uireload/icons/FlagFilled";
import HomeWorkFilledIcon from "uireload/icons/HomeWorkFilled";
import LineChartIcon from "uireload/icons/LineChart";
import PiggyBankFilledIcon from "uireload/icons/PiggyBankFilled";
import ReceiptLongFilledIcon from "uireload/icons/ReceiptLongFilled";
import ReceiptOutlinedIcon from "uireload/icons/ReceiptOutlined";
import SyncIcon from "uireload/icons/Sync";
import TelegramFilledIcon from "uireload/icons/TelegramFilled";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import {
  LinkCard,
  CallToAction,
  CheckList,
  FeatureList,
  SectionHeader,
  StatGroup,
  StepCards,
} from "@/components/Elements";
import { CALCULATOR_CATALOG } from "@/constants/calculatorCatalog";
import QuickCalc from "./QuickCalc";
import HeroActions from "./HeroActions";

import styles from "./Home.module.css";

const TOOLS = [
  {
    href: "/loan-emi-calculator",
    title: "Loan EMI",
    text: "Solve for the EMI, the tenure or the interest rate. Add prepayments and edit the amortisation table month by month.",
    icon: CalculatorFilledIcon,
    size: "wide",
  },
  {
    href: "/sip-calculator",
    title: "SIP",
    text: "Monthly investing with annual step-ups and an opening lump sum.",
    icon: TrendingUpIcon,
    size: "tall",
  },
  {
    href: "/income-tax-calculator",
    title: "Income tax",
    text: "Your tax for a budget year and regime, slab by slab.",
    icon: ReceiptLongFilledIcon,
  },
  {
    href: "/fd-calculator",
    title: "Fixed deposit",
    text: "Maturity value and interest earned.",
    icon: BankFilledIcon,
  },
  {
    href: "/rd-calculator",
    title: "Recurring deposit",
    text: "What monthly deposits grow into.",
    icon: EventRepeatFilledIcon,
  },
  {
    href: "/lumpsum-calculator",
    title: "Lumpsum",
    text: "Growth of a one-time investment.",
    icon: PiggyBankFilledIcon,
  },
  {
    href: "/mortgage-calculator",
    title: "Mortgage",
    text: "Home loan repayments with prepayments.",
    icon: HomeWorkFilledIcon,
  },
] as const;

const WORKSPACE_FEATURES = [
  { icon: ReceiptOutlinedIcon, title: "Expenses & income", text: "Every rupee in and out, by day, category and payment mode." },
  { icon: CalculatorFilledIcon, title: "Loans", text: "What you borrowed, the EMI, the rate and when each loan ends." },
  { icon: LineChartIcon, title: "Investments", text: "Stocks and mutual funds at market prices, beside your FDs, RDs and SIPs." },
  { icon: CreditCardFilledIcon, title: "Cards", text: "Credit limits, bills due and what is still unpaid." },
  { icon: SyncIcon, title: "Recurring & subscriptions", text: "Upcoming dues before they surprise you." },
  { icon: FlagFilledIcon, title: "Goals", text: "Targets, progress and how far there is to go." },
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
        <CheckList
          className={styles.trust}
          icon={<CheckCircleFilledIcon />}
          items={["No sign-up for calculators", "Works in your currency", "Built for phones too"]}
          orientation="horizontal"
          size="sm"
        />
      </div>
      <div className={styles.heroVisual}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <QuickCalc />
      </div>
    </section>

    <section aria-label="MoneyReload in numbers">
      <StatGroup
        align="start"
        className={styles.stats}
        items={[
          { value: String(CALCULATOR_CATALOG.length), label: "calculators" },
          { value: "3", label: "ways to solve a loan" },
          { value: "0", label: "cost, forever" },
          { value: "1", label: "place for all your money" },
        ]}
        size="lg"
      />
    </section>

    <section className={styles.section}>
      <SectionHeader
        description="Each calculator explains its result, and most of those about savings, investments and loans also show how it builds up over time."
        eyebrow={<span className="mr-eyebrow">Tools</span>}
        size="lg"
        title="Smart financial tools, made simple"
      />
      <div className={styles.bento}>
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const size = "size" in tool ? tool.size : undefined;
          return (
            <LinkCard
              key={tool.href}
              className={`${styles.tile} ${size ? styles[size] : ""}`}
              description={tool.text}
              href={tool.href}
              icon={<Icon />}
              orientation="vertical"
              title={tool.title}
            />
          );
        })}
        <LinkCard
          className={`${styles.tile} ${styles.tileAll}`}
          description="Retirement, goals, PPF, NPS, HRA, GST, rent vs buy, credit card payoff and more."
          href="/calculators"
          orientation="vertical"
          title="See every calculator"
        />
      </div>
    </section>

    <section className={styles.showcase}>
      <div className={styles.showcaseText}>
        <SectionHeader
          classNames={{ description: styles.showcaseLead, title: styles.showcaseTitle }}
          description="Sign in and MoneyReload becomes a private ledger for your loans, spending, investments and cards, with a Telegram bot for adding entries on the go."
          eyebrow={<span className={`mr-eyebrow ${styles.eyebrowOnDark}`}>Your workspace</span>}
          size="lg"
          title="Your whole financial life, on one calm screen"
        />
        <FeatureList
          className={styles.featureList}
          classNames={{ description: styles.featureText, icon: styles.featureIcon, title: styles.featureTitle }}
          items={WORKSPACE_FEATURES.map(({ icon: Icon, title, text }) => ({
            title,
            description: text,
            icon: <Icon />,
          }))}
        />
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
          <TelegramFilledIcon size="1.25rem" /> /add_expense → Lunch, ₹450 added to Expenses
        </div>
      </div>
    </section>

    <section className={styles.section}>
      <SectionHeader
        eyebrow={<span className="mr-eyebrow">How it works</span>}
        size="lg"
        title="From a quick sum to a clear plan"
      />
      <StepCards
        items={STEPS.map(({ title, text }) => ({ title, description: text }))}
      />
    </section>

    <CallToAction
      actions={<HeroActions />}
      className={styles.cta}
      description="Free to use, private by default, and made for everyday money decisions."
      size="lg"
      title="Start with a calculator. Stay for the clarity."
      variant="outline"
    />
  </main>
);

export default HomePage;
