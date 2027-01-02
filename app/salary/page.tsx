import SalaryPage from "./SalaryPage";

const title = "Salary - MoneyReload";
const description =
  "Your salary by financial year, with changes, PF and bonuses.";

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

export default SalaryPage;
