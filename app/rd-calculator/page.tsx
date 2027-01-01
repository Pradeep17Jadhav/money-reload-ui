import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import RDPage from "./RDPage";

const title = "RD Calculator: Recurring Deposit Maturity | MoneyReload";
const description =
  "Estimate the interest and maturity value of a recurring deposit from the monthly amount, interest rate and tenure.";

export const metadata = pageMetadata({
  path: "/rd-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/rd-calculator" name={title} description={description} />
    {await RDPage()}
  </>
);

export default Page;
