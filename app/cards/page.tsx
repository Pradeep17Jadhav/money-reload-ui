import CardsPage from "./CardsPage";

const title = "Cards - MoneyReload";
const description = "Track the cards you hold and their monthly bills.";
const keywords = "track cards, credit card bills, moneyreload cards";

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

export default CardsPage;
