import GoldPage from "./GoldPage";

const title = "Gold - MoneyReload";
const description =
  "Your coins, ornaments and digital gold at today's rate.";
const keywords = "gold, gold rate, moneyreload gold";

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

export default GoldPage;
