import StocksPage from "./StocksPage";

const title = "Stocks - MoneyReload";
const description =
  "Your shares at live market prices, with profit, XIRR and today's move.";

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

export default StocksPage;
