import NetWorthPage from "./NetWorthPage";

const title = "Net Worth - MoneyReload";
const description =
  "What you own less what you owe, month by month.";
const keywords = "net worth, assets, debts, moneyreload net worth";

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

export default NetWorthPage;
