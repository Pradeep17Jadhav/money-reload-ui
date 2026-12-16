import PortfolioPage from "./PortfolioPage";

const title = "Portfolio - MoneyReload";
const description =
  "Allocation, growth against NIFTY 50 and capital gains across stocks and mutual funds.";
const keywords = "portfolio, capital gains, xirr, moneyreload";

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

export default PortfolioPage;
