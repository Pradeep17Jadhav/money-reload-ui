import FundDetailRoutePage from "./FundDetailRoutePage";

const title = "Mutual fund - MoneyReload";
const description =
  "One fund with its purchases, SIP instalments and redemptions.";
const keywords = "mutual fund holding, moneyreload";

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

export default FundDetailRoutePage;
