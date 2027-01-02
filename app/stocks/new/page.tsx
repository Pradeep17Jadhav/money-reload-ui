import NewStockRoutePage from "./NewStockRoutePage";

const title = "Add stock - MoneyReload";
const description = "Record a share purchase.";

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

export default NewStockRoutePage;
