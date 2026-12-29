import SalaryPage from "./SalaryPage";

const title = "Salary - MoneyReload";
const description =
  "Your salary by financial year, with changes, PF and bonuses.";
const keywords = "salary, take-home salary, moneyreload salary";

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

export default SalaryPage;
