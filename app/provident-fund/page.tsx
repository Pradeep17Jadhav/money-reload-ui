import ProvidentFundPage from "./ProvidentFundPage";

const title = "Provident Fund - MoneyReload";
const description =
  "Your PF balance from your salary and passbook, with yearly interest.";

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

export default ProvidentFundPage;
