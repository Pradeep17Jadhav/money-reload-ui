import BudgetsPage from "./BudgetsPage";

const title = "Budgets - MoneyReload";
const description =
  "Monthly spending limits by category, and how much of each is left.";

export const metadata = {
  title,
  description,
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    description,
  },
};

export default BudgetsPage;
