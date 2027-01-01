import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import IncomeTaxPage from "./IncomeTaxPage";

const title = "Income Tax Calculator FY 2026-27 | MoneyReload";
const description =
  "Estimate your income tax for FY 2026-27 under the new regime, with surcharge and marginal relief, using the 2026 budget slabs.";

export const metadata = pageMetadata({
  path: "/income-tax-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/income-tax-calculator" name={title} description={description} />
    {await IncomeTaxPage()}
  </>
);

export default Page;
