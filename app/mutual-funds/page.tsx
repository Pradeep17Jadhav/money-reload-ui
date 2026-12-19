import MutualFundsPage from "./MutualFundsPage";

const title = "Mutual Funds - MoneyReload";
const description = "Your mutual funds and SIPs at the latest NAV.";
const keywords = "mutual funds, sip tracker, moneyreload mutual funds";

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

export default MutualFundsPage;
