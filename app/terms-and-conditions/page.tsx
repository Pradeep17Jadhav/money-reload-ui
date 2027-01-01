import { pageMetadata } from "@/helpers/seo";
import TermsConditionsPage from "./TermsConditionsPage";

const title = "Terms and Conditions | MoneyReload";
const description =
  "Review the terms and conditions for using MoneyReload. Understand the rules, disclaimers, and legal guidelines for our website and services.";

export const metadata = pageMetadata({
  path: "/terms-and-conditions",
  title,
  description,
});

export default TermsConditionsPage;
