import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import SIPPage from "./SIPPage";

const title = "SIP Calculator: Step-Up and Returns | MoneyReload";
const description =
  "Calculate SIP returns and future value with an annual step-up and an initial lump sum, and see the growth year by year.";

export const metadata = pageMetadata({
  path: "/sip-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/sip-calculator" name={title} description={description} />
    {await SIPPage()}
  </>
);

export default Page;
