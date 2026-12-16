import StocksPage from "./StocksPage";

const title = "Stocks - MoneyReload";
const description =
  "Your shares at live market prices, with profit, XIRR and today's move.";
const keywords = "stocks, share portfolio, moneyreload stocks";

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

export default StocksPage;
