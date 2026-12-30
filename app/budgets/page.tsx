import BudgetsPage from "./BudgetsPage";

const title = "Budgets - MoneyReload";
const description =
  "Monthly spending limits by category, and how much of each is left.";
const keywords = "budget, monthly budget, moneyreload budgets";

export const metadata = {
  title,
  description,
  keywords,
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    description,
    keywords,
  },
};

export default BudgetsPage;
