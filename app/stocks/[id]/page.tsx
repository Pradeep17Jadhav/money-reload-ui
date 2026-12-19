import StockDetailRoutePage from "./StockDetailRoutePage";

const title = "Stock - MoneyReload";
const description = "One holding with its purchases, sales and dividends.";
const keywords = "stock holding, moneyreload stocks";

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

export default StockDetailRoutePage;
