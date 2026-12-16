import NewFundRoutePage from "./NewFundRoutePage";

const title = "Add mutual fund - MoneyReload";
const description = "Record a lump sum or SIP in a mutual fund.";
const keywords = "add mutual fund, sip, moneyreload";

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

export default NewFundRoutePage;
