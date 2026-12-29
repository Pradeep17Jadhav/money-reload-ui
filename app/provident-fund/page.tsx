import ProvidentFundPage from "./ProvidentFundPage";

const title = "Provident Fund - MoneyReload";
const description =
  "Your PF balance from your salary and passbook, with yearly interest.";
const keywords = "provident fund, EPF balance, moneyreload pf";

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

export default ProvidentFundPage;
