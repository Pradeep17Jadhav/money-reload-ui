import ExpensesPage from "./ExpensesPage";

const title = "Expenses - MoneyReload";
const description = "Track what you spend each month.";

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

export default ExpensesPage;