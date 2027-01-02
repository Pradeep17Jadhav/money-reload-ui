import GoldPage from "./GoldPage";

const title = "Gold - MoneyReload";
const description =
  "Your coins, ornaments and digital gold at today's rate.";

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

export default GoldPage;
