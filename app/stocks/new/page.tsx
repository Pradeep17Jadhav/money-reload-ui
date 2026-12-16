import NewStockRoutePage from "./NewStockRoutePage";

const title = "Add stock - MoneyReload";
const description = "Record a share purchase.";
const keywords = "add stock, moneyreload stocks";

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

export default NewStockRoutePage;
