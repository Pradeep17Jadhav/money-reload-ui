import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import MortgagePage from "./MortgagePage";

const title = "Mortgage Calculator with Prepayment | MoneyReload";
const description =
  "Calculate the EMI and total interest on a mortgage, with prepayments and a balance chart. Set the rate, term and currency yourself.";

export const metadata = pageMetadata({
  path: "/mortgage-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/mortgage-calculator" name={title} description={description} />
    {await MortgagePage()}
  </>
);

export default Page;
