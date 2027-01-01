import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import FDPage from "./FDPage";

const title = "FD Calculator: Fixed Deposit Maturity | MoneyReload";
const description =
  "Estimate the interest and maturity value of a fixed deposit, with interest compounded quarterly, from the principal and tenure.";

export const metadata = pageMetadata({
  path: "/fd-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/fd-calculator" name={title} description={description} />
    {await FDPage()}
  </>
);

export default Page;
