import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import LoanPage from "./LoanPage";

const title = "Loan EMI Calculator with Prepayment | MoneyReload";
const description =
  "Work out the monthly EMI and total interest on a loan, then see how prepayments shorten the tenure. Home, car and personal loans.";

export const metadata = pageMetadata({
  path: "/loan-emi-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/loan-emi-calculator" name={title} description={description} />
    {await LoanPage()}
  </>
);

export default Page;
