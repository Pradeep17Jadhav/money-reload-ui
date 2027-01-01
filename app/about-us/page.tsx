import { pageMetadata } from "@/helpers/seo";
import AboutUsPage from "./AboutUsPage";

const title = "About Us | MoneyReload";
const description =
  "Who built MoneyReload, why it exists, and what its calculators do and do not do. Free, independent, and built for estimates, not advice.";

export const metadata = pageMetadata({
  path: "/about-us",
  title,
  description,
});

export default AboutUsPage;
