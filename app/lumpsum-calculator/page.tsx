import ToolJsonLd from "@/components/System/ToolJsonLd/ToolJsonLd";
import { pageMetadata } from "@/helpers/seo";
import LumpsumPage from "./LumpsumPage";

const title = "Lumpsum Calculator: Mutual Fund Returns | MoneyReload";
const description =
  "Estimate the value of a one-time mutual fund investment at a chosen annual return and period, with a year-by-year growth schedule.";

export const metadata = pageMetadata({
  path: "/lumpsum-calculator",
  title,
  description,
});

const Page = async () => (
  <>
    <ToolJsonLd path="/lumpsum-calculator" name={title} description={description} />
    {await LumpsumPage()}
  </>
);

export default Page;
