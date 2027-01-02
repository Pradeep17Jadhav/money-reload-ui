import StockDetailRoutePage from "./StockDetailRoutePage";

const title = "Stock - MoneyReload";
const description = "One holding with its purchases, sales and dividends.";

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

export default StockDetailRoutePage;
