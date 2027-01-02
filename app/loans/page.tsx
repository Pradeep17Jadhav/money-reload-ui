import LoansPage from "./LoansPage";

const title = "Loans - MoneyReload";
const description = "Track the loans you hold and what is left to repay.";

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

export default LoansPage;