import NewFundRoutePage from "./NewFundRoutePage";

const title = "Add mutual fund - MoneyReload";
const description = "Record a lump sum or SIP in a mutual fund.";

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

export default NewFundRoutePage;
