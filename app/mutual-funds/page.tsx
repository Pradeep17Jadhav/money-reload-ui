import MutualFundsPage from "./MutualFundsPage";

const title = "Mutual Funds - MoneyReload";
const description = "Your mutual funds and SIPs at the latest NAV.";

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

export default MutualFundsPage;
