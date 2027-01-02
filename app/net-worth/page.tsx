import NetWorthPage from "./NetWorthPage";

const title = "Net Worth - MoneyReload";
const description =
  "What you own less what you owe, month by month.";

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

export default NetWorthPage;
