import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import PersonalLoanPage from "./PersonalLoanPage";

const title = "Personal Loan EMI Calculator | MoneyReload";
const description =
  "Calculate the monthly EMI on a personal loan, with prepayment savings and a repayment schedule. Enter the amount, rate and tenure.";

export const metadata = pageMetadata({
  path: "/personal-loan-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/personal-loan-calculator" name={title} description={description} />
    {await PersonalLoanPage()}
  </>
);

export default Page;
