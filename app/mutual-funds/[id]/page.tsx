import FundDetailRoutePage from "./FundDetailRoutePage";

const title = "Mutual fund - MoneyReload";
const description =
  "One fund with its purchases, SIP instalments and redemptions.";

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

export default FundDetailRoutePage;
